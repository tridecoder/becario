// ARTE de la Redacción de papel (`catacumba`). Misma geometría,
// mismos hotspots, walkboxes, entradas y posiciones que catacumba.art.js: aquí solo cambia CÓMO se pinta.
// Reglas del piloto:
//   · planos de color: pared ocre, zócalo verde, suelo de tablas (el único patrón de la sala: las juntas, grandes);
//     nada de tramado, ruido, manchas, halos de luz ni viñeta;
//   · paleta corta: ocre + verde + madera, y tres acentos: papel (crema), rojo y latón;
//   · contorno oscuro de 1 px en todo lo que se puede tocar; sombra de un solo tono;
//   · fuera el atrezo MUDO (lapicero, papeles del suelo, periódicos, una de las dos bobinas, el polvo que flota); NUNCA
//     un objeto con hotspot ni algo que un diálogo o un «Mirar» describe (el despertador, el boli muerto de Aurora, el
//     roscón de Navidad, el espumillón con su bola). En la pared de cierre, tres piezas grandes: el reloj, la galería
//     de ex-jefes y la cajonera de tipos; en la mesa de Teodoro, su lámpara de banquero.
import { rect, hline, vline, line, poly, ellipse, px, label, measureText } from '../../../engine/draw.js';
import { matricial } from '../../../engine/hoja.js';
import * as kit from '../../lib/kit.js';
import { placaSala, rotuloZona } from './lib-limpio.js';

/** Texto con la fuente del juego cuya parte alta de las mayúsculas cae en y (la fuente reserva 3 filas de tilde). */
function cap(g, text, x, y, c, opts = {}) {
  const w = measureText(text, opts);
  const ax = opts.align === 'center' ? x - (w >> 1) : opts.align === 'right' ? x - w : x;
  const o = { ...opts }; delete o.align;
  label(g, text, ax, y - 3, c, o);
  return w;
}

const C = {
  ink: '#1c120e',
  techo: '#2c2019', tubo: '#7a7468', tuboSh: '#4a4640',
  pared: '#c29a58', paredSh: '#a17c40', paredHi: '#d2ad6c',
  zocalo: '#2f5c42', zocaloSh: '#22452f',
  suelo: '#744628', sueloSh: '#5c361e', junta: '#4c2c18',
  madera: '#8c5631', maderaSh: '#623a1f', maderaHi: '#a86c3e',
  papel: '#f3ead0', papelSh: '#cdbf9a', texto: '#6a6458',
  rojo: '#cc2c20', rojoSh: '#8a1a14', alfombra: '#6c261a',
  laton: '#e2b444', latonSh: '#a37e1e',
  cortina: '#3c6e52', cortinaSh: '#28503a',
  hueco: '#24170f',
  azul: '#2a5aa8', azulHi: '#8ec4ff', azulSh: '#183a72',
  gris: '#8a8a88', grisSh: '#5a5a5c',
};

/** Caja con contorno oscuro y una sola sombra (abajo y a la derecha). */
function caja(g, x, y, w, h, c, sh, o = {}) {
  rect(g, x, y, w, h, C.ink);
  rect(g, x + 1, y + 1, w - 2, h - 2, c);
  if (sh) { rect(g, x + w - 1 - (o.sd || 1), y + 1, o.sd || 1, h - 2, sh); rect(g, x + 1, y + h - 2, w - 2, 1, sh); }
}

/** [N-FAX] El PRIMER PLANO DEL FAX (inserto, engine/hoja.js) en planos: la pared lisa detrás, el frontal del fax
 *  enorme con la ranura, el teclado y las tres teclas de marcación rápida, la pantallita, los dos pilotos, la visera de
 *  Teodoro asomando y sus dos manos (puño azul marino, manga blanca) que teclean con dos dedos. Mismo contrato y mismas
 *  medidas que `insertoFax` de catacumba.art.js: la ranura a 36 px del pie del cuadro. */
function insertoFaxLimpio(g, r, t, S) {
  const { x, y, w, h } = r;
  const F = { cuerpo: '#e4d8b4', sombra: '#b8a880', tecla: '#f6efda', teclaSh: '#c8bc98', gris: '#8a8a88', piel: '#eab896', pielSh: '#c8906c' };
  rect(g, x, y, w, h, C.pared); rect(g, x, y + h - 40, w, 40, C.zocalo);                 // la pared de cierre, lisa
  const fy = y + h - 36;
  rect(g, x + 2, fy - 4, w - 4, 40, C.ink);
  rect(g, x + 3, fy - 3, w - 6, 6, F.sombra); rect(g, x + 5, fy - 1, w - 10, 2, C.ink);    // la boca de la ranura
  rect(g, x + 3, fy + 3, w - 6, 32, F.cuerpo); rect(g, x + w - 7, fy + 3, 4, 32, F.sombra);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    const kx = x + 14 + i * 13, ky = fy + 8 + j * 8;
    rect(g, kx - 1, ky - 1, 12, 8, C.ink); rect(g, kx, ky, 10, 6, F.tecla); rect(g, kx, ky + 5, 10, 1, F.teclaSh);
  }
  for (let i = 0; i < 3; i++) {
    const kx = x + 80 + i * 14, ky = fy + 8;
    rect(g, kx - 1, ky - 1, 13, 9, C.ink); rect(g, kx, ky, 11, 7, F.gris); kit.micro(g, String(i + 1), kx + 4, ky + 1, '#ffffff');
  }
  const lx = x + w - 112, ly = fy + 9;
  rect(g, lx - 2, ly - 2, 92, 15, C.ink); rect(g, lx, ly, 88, 11, '#123a1a');
  matricial(g, String(S.pantalla || '20:59'), lx + 3, ly + 1, '#7cf08a');
  const verde = S.led !== 'rojo', on = Math.floor(t / 300) % 2 === 0;
  rect(g, x + w - 17, fy + 8, 6, 5, C.ink); rect(g, x + w - 16, fy + 9, 4, 3, verde && on ? '#7cf08a' : '#2a6a34');
  rect(g, x + w - 17, fy + 15, 6, 5, C.ink); rect(g, x + w - 16, fy + 16, 4, 3, !verde && on ? '#ff5a40' : C.rojoSh);
  // la visera de Teodoro asomando por el borde de arriba
  poly(g, [[x, y], [x + 46, y], [x + 38, y + 6], [x, y + 8]], C.ink);
  poly(g, [[x, y], [x + 44, y], [x + 37, y + 5], [x, y + 7]], '#22a04a');
  if (S.colgando) { rect(g, x + 7, fy - 23, 32, 22, C.ink); rect(g, x + 8, fy - 22, 30, 20, '#ffffff'); for (let i = 0; i < 4; i++) hline(g, x + 11, fy - 19 + i * 4, 20 - (i % 2) * 6, C.texto); }
  if (!S.manos) return;
  const mano = (mx, my, dedo, izq) => {
    const by = y + h, d = izq ? -6 : 6;
    poly(g, [[mx - 6, my + 8], [mx + 9, my + 8], [mx + 9 + d, by], [mx - 6 + d, by]], C.ink);
    poly(g, [[mx - 5, my + 9], [mx + 8, my + 9], [mx + 8 + d, by], [mx - 5 + d, by]], '#f8f6f0');
    rect(g, mx - 6, my + 5, 15, 6, C.ink); rect(g, mx - 5, my + 6, 13, 4, '#202848');      // el puño azul marino
    rect(g, mx - 5, my - 3, 13, 10, C.ink); rect(g, mx - 4, my - 2, 11, 8, F.piel); rect(g, mx + 5, my - 2, 2, 8, F.pielSh);
    const fy2 = my - 7 + (dedo ? 3 : 0), fx = mx + (izq ? 4 : -2);
    rect(g, fx - 1, fy2 - 1, 5, 7, C.ink); rect(g, fx, fy2, 3, 6, F.piel);                  // el índice
  };
  const f = S.tecleando ? Math.floor(t / 120) % 4 : -1;
  mano(x + 30, fy + 20, f === 0 || f === 1, true);
  mano(x + 62, fy + 22, f === 2 || f === 3, false);
  if (S.tiende) { rect(g, x + w - 31, fy - 17, 12, 10, C.ink); rect(g, x + w - 30, fy - 16, 10, 8, F.piel); rect(g, x + w - 22, fy - 10, 12, 5, '#202848'); }
}

export function catacumbaLimpia(art, G) {
  const { W, FL, FAX, DESK_Y, DESK_ZY, FAX_ENM } = G;

  // ---------------------------------------------------------------- fondo
  function techo(g) {
    rect(g, 0, 0, W, 15, C.techo);
    rect(g, 0, 4, W, 4, C.tubo); hline(g, 0, 7, W, C.tuboSh);                  // un solo conducto
    for (const bx of [24, 118, 214, 300]) rect(g, bx, 3, 3, 6, C.tuboSh);
    rect(g, 0, 15, W, 2, C.ink);
  }
  function pared(g) {
    rect(g, 0, 17, W, 53, C.pared);
    rect(g, 0, 17, W, 3, C.paredSh);                                           // sombra bajo el techo: un tono
    rect(g, 0, 69, W, 2, C.paredHi);                                           // moldura
    rect(g, 0, 71, W, 25, C.zocalo);
    rect(g, 0, 71, W, 1, C.ink);
    rect(g, 0, 94, W, 3, C.maderaSh); hline(g, 0, 97, W, C.ink);               // rodapié
  }
  function suelo(g) {
    rect(g, 0, 98, W, 46, C.suelo);
    rect(g, 0, 98, W, 3, C.sueloSh);                                           // sombra al pie de la pared
    // el único patrón de la sala: juntas de tabla en perspectiva, anchas y pocas
    const vpx = W / 2, vpy = 30;
    for (let xb = -200; xb <= W + 200; xb += 26) {
      const k0 = (98 - vpy) / (144 - vpy), x0 = Math.round(vpx + (xb - vpx) * k0);
      line(g, x0, 101, xb, 143, C.junta);
    }
    // la alfombra de Teodoro: un plano rojo con un filete de latón
    const q = [[54, 108], [166, 108], [172, 138], [44, 138]];
    poly(g, q, C.alfombra);
    poly(g, [[58, 110], [162, 110], [167, 136], [49, 136]], C.latonSh);
    poly(g, [[60, 111], [160, 111], [165, 135], [51, 135]], C.alfombra);
  }
  function puerta(g) {
    const x = 6, y = 33, w = 34, h = FL - 33;
    rect(g, x - 4, y - 4, w + 8, h + 4, C.ink);
    rect(g, x - 3, y - 3, w + 6, h + 3, C.madera); rect(g, x + w + 1, y - 3, 2, h + 3, C.maderaSh);
    // al otro lado: la Redacción web, azul de pantallas
    rect(g, x, y, w, h, C.azulSh);
    rect(g, x, y + h - 14, w, 14, C.azul);
    rect(g, x + 7, y + 22, 9, 7, C.ink); rect(g, x + 8, y + 23, 7, 5, C.azulHi);
    rect(g, x + 19, y + 24, 9, 7, C.ink); rect(g, x + 20, y + 25, 7, 5, C.azulHi);
    rect(g, x + 2, y + 6, w - 4, 2, '#e8f4ff');
    // las dos hojas abiertas, de canto
    for (const lx of [x, x + w - 4]) { rect(g, lx, y, 4, h, C.madera); vline(g, lx + (lx === x ? 3 : 0), y, h, C.maderaSh); }
    placaSala(g, 3, 10, 'pecera', { flecha: '<' });
    // felpudo del color del destino, plano
    poly(g, [[x - 1, FL + 1], [x + w + 1, FL + 1], [x + w + 4, FL + 7], [x - 4, FL + 7]], C.azulSh);
    hline(g, x - 4, FL + 7, w + 8, C.azul);
  }
  function galeradas(g) {
    const x0 = 76, x1 = 170;
    line(g, x0, 17, x1, 19, C.ink);
    const tiras = [[80, 19, 7], [91, 23, 7], [102, 16, 7], [113, 21, 7], [146, 18, 7], [157, 22, 7]];
    for (const [x, len, w] of tiras) {
      const y = 18 + Math.round((x - x0) / (x1 - x0) * 2);
      caja(g, x, y + 1, w + 2, len, C.papel, C.papelSh);
      for (let i = 0; i < len - 6; i += 3) hline(g, x + 2, y + 4 + i, w - 2 - (i % 2), C.texto);
      hline(g, x + 2, y + len - 5, w - 2, C.rojo);
      rect(g, x + (w >> 1), y - 1, 2, 3, C.maderaSh);                       // la pinza
    }
  }
  function talleres(g) {
    const x = 125, y = 30, w = 35, h = 11;
    line(g, x + 4, y, x + 17, y - 10, C.ink); line(g, x + w - 4, y, x + 17, y - 10, C.ink);
    caja(g, x, y, w, h, '#f6f4ee', null);
    rect(g, x + 1, y + 1, w - 2, 1, C.azul); rect(g, x + 1, y + h - 2, w - 2, 1, C.azul);
    kit.micro(g, 'TALLERES', x + (w >> 1) + 1, y + 3, C.azulSh, { align: 'center' });
  }
  function camastro(g) {
    // el hueco tras la cortina, plano y oscuro, con el catre a la vista
    rect(g, 40, 49, 41, 48, C.hueco);
    rect(g, 45, 80, 30, 2, C.gris);                                              // bastidor
    vline(g, 47, 82, 12, C.grisSh); vline(g, 72, 82, 12, C.grisSh);
    caja(g, 45, 72, 31, 9, C.papel, C.papelSh);                                  // colchón de rayas (tres)
    for (const sx of [52, 60, 68]) vline(g, sx, 73, 7, '#5a7cc0');
    caja(g, 47, 68, 12, 6, '#ffffff', C.papelSh);                                // almohada
    // la cortina entreabierta: dos paños lisos con dos pliegues
    rect(g, 38, 46, 45, 3, C.ink); rect(g, 39, 47, 43, 1, C.madera);
    for (const [x, w] of [[39, 9], [69, 12]]) {
      rect(g, x, 49, w, 47, C.cortina);
      vline(g, x + 3, 50, 45, C.cortinaSh); vline(g, x + w - 3, 50, 45, C.cortinaSh); vline(g, x + w - 1, 49, 47, C.ink);
    }
    // el despertador rojo, en el suelo
    ellipse(g, 59, 92, 4, 4, C.ink); ellipse(g, 59, 92, 3, 3, C.rojo); ellipse(g, 59, 92, 2, 2, '#ffffff');
    px(g, 59, 91, C.ink); px(g, 59, 92, C.ink); px(g, 60, 92, C.ink);
  }
  function papelera(g) {
    const x = 64, y = 90, w = 12, h = 13;
    poly(g, [[x, y], [x + w, y], [x + w - 1, y + h], [x + 1, y + h]], C.ink);
    poly(g, [[x + 1, y + 1], [x + w - 1, y + 1], [x + w - 2, y + h - 1], [x + 2, y + h - 1]], C.gris);
    rect(g, x + 7, y + 2, 2, h - 3, C.grisSh); hline(g, x + 1, y + 1, w - 2, '#b4b4b0');
  }
  function silla(g) {
    const x = 83, y = 80;
    rect(g, x - 1, y - 1, 6, 20, C.ink); rect(g, x, y, 4, 18, C.madera);
    rect(g, x - 1, y + 17, 16, 5, C.ink); rect(g, x, y + 18, 14, 3, C.madera);
    rect(g, x + 1, y + 21, 2, 7, C.maderaSh); rect(g, x + 11, y + 21, 2, 7, C.maderaSh);
  }
  function pilastras(g) {
    for (const x of [80, 169, 239]) { rect(g, x, 17, 6, FL - 17, C.paredSh); vline(g, x + 5, 17, FL - 17, C.ink); vline(g, x - 1, 17, FL - 17, C.ink); }
  }
  function reloj(g) {
    const cx = 187, cy = 40;
    ellipse(g, cx, cy, 11, 11, C.ink); ellipse(g, cx, cy, 10, 10, C.gris); ellipse(g, cx, cy, 8, 8, '#ffffff');
    for (let i = 0; i < 12; i += 3) { const a = i / 12 * Math.PI * 2; px(g, Math.round(cx + Math.sin(a) * 7), Math.round(cy - Math.cos(a) * 7), C.ink); }
    // las 20:59: horaria casi en el 9, minutero casi en el 12
    line(g, cx, cy, cx - 5, cy - 1, C.ink, 2); line(g, cx, cy, cx - 1, cy - 7, C.ink); px(g, cx, cy, C.rojo);
  }
  function fotos(g) {
    // cuatro ex-jefes de cierre en sepia, TODOS con bigote: retratos de busto (cara clara sobre fondo claro, pelo y
    // bigote oscuros y anchos, cuello blanco y corbata), no calaveras: nada de cuencas negras ni dientes
    const bx = 198, by = 27, bw = 42, bh = 26;
    caja(g, bx, by, bw, bh, C.maderaSh, null);
    const pelos = [[1, 2, 6, 2], [1, 2, 3, 2], [2, 1, 4, 1], [1, 2, 6, 3]];   // raya, calvo de un lado, poco, tupé
    for (let i = 0; i < 4; i++) {
      const x = bx + 2 + i * 10, y = by + 3;
      rect(g, x, y, 9, 20, C.ink); rect(g, x + 1, y + 1, 7, 18, '#d8ccb0');      // marco y fondo de estudio, claros
      rect(g, x + 1, y + 14, 7, 5, '#4a3e36');                                    // el traje
      rect(g, x + 3, y + 14, 3, 2, '#fbf6e8'); px(g, x + 4, y + 15, '#6a2a24'); px(g, x + 4, y + 16, '#6a2a24');   // cuello y corbata
      rect(g, x + 2, y + 4, 5, 8, '#efdcc0'); px(g, x + 1, y + 6, '#efdcc0'); px(g, x + 7, y + 6, '#efdcc0');      // la cara y las orejas
      rect(g, x + 3, y + 12, 3, 2, '#d8c0a0');                                    // el cuello
      const [hx, hy, hw, hh] = pelos[i]; rect(g, x + 1 + hx, y + hy, hw, hh, '#3a2c24');
      px(g, x + 3, y + 6, '#3a2c24'); px(g, x + 5, y + 6, '#3a2c24');             // ojos
      rect(g, x + 1, y + 9, 7, 1, '#2a201a'); px(g, x + 1, y + 10, '#2a201a'); px(g, x + 7, y + 10, '#2a201a');   // EL BIGOTE, de manillar
    }
  }
  function cajonera(g) {
    // la cajonera de tipos: un mueble simple de cinco por cuatro cajones con su tirador de latón, y el componedor encima
    const x = 172, y = 64, w = 42, h = 34;
    caja(g, x, y, w, h, C.madera, C.maderaSh, { sd: 2 });
    rect(g, x - 1, y - 2, w + 2, 3, C.ink); rect(g, x, y - 1, w, 1, C.maderaHi);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const cx = x + 3 + i * 8, cy = y + 3 + j * 7;
      rect(g, cx, cy, 7, 6, C.maderaSh); rect(g, cx + 2, cy + 2, 3, 1, C.laton);
    }
    rect(g, x + 4, y - 7, 12, 5, C.ink); rect(g, x + 5, y - 6, 10, 3, C.gris);   // el componedor con los tipos
    for (let i = 0; i < 4; i++) px(g, x + 6 + i * 2, y - 6, C.ink);
  }
  function lampara(g) {
    // la lámpara de banquero de Teodoro: pantalla verde, pie de latón (y su luz: un solo plano más claro en la mesa)
    const x = 157, y = DESK_Y;
    rect(g, x + 3, y - 12, 2, 11, C.latonSh); rect(g, x, y - 2, 8, 3, C.ink); rect(g, x + 1, y - 1, 6, 1, C.laton);
    poly(g, [[x - 3, y - 12], [x + 11, y - 12], [x + 9, y - 18], [x - 1, y - 18]], C.ink);
    poly(g, [[x - 2, y - 13], [x + 10, y - 13], [x + 8, y - 17], [x, y - 17]], '#2e9a52');
    hline(g, x - 1, y - 12, 10, '#fff2b0');
  }
  function navidad(g) {
    // [N1] [N2] Navidad (lib-navidad.js, en limpio): el espumillón sobre las galeradas, una bola y el roscón sin abrir
    // de la mesa de Aurora (en su caja: «hay un roscón en cada mesa y nadie corta el suyo»)
    for (let x = 92; x <= 166; x++) {
      const y = Math.round(12 + Math.sin((x - 92) / 74 * Math.PI) * 6);
      if (((x - 92) >> 3) % 4 === 3) continue;                                    // pelado: le faltan tramos
      rect(g, x, y, 1, 2, (x & 1) ? C.laton : C.latonSh);
    }
    vline(g, 306, 15, 14, C.ink); ellipse(g, 306, 31, 3, 3, C.ink); ellipse(g, 306, 31, 2, 2, C.rojo); px(g, 305, 30, '#ff8a70');
    const rx = 256, ry = 76;                                                     // la caja del roscón, sobre la mesa de Aurora
    caja(g, rx, ry, 15, 7, '#f6eedc', C.papelSh);
    rect(g, rx + 3, ry + 2, 7, 2, '#d49a48'); px(g, rx + 4, ry + 2, C.rojo); px(g, rx + 8, ry + 2, '#3aa040');
    vline(g, rx + 11, ry, 7, C.rojo); px(g, rx + 10, ry - 1, C.rojo); px(g, rx + 12, ry - 1, C.rojo);
  }
  function faxEnmarcado(g) {
    const { x, y, w, h } = FAX_ENM;
    caja(g, x, y, w, h, C.madera, null);
    rect(g, x + 2, y + 2, w - 4, h - 4, C.papel);
    hline(g, x + 3, y + 4, w - 6, C.texto);
    kit.micro(g, '?', x + (w >> 1), y + 7, C.ink, { align: 'center' });
    line(g, x + 3, y + 16, x + 6, y + 14, C.azul); line(g, x + 6, y + 14, x + 9, y + 17, C.azul); line(g, x + 9, y + 17, x + 12, y + 14, C.azul);
  }
  function rotativa(g) {
    const x = 120, y = 55, w = 37, h = 13;
    for (let yy = y + h; yy < 81; yy++) px(g, 148 + ((yy >> 1) & 1), yy, C.ink);   // el cable rizado baja al teléfono
    caja(g, x, y, w, h, '#ffffff', null);
    rect(g, x + 1, y + 1, w - 2, 3, C.rojo);
    kit.micro(g, 'ROTATIVA', x + (w >> 1) + 1, y + 6, C.rojoSh, { align: 'center' });
  }
  function mesaAurora(g) {
    const x = 246, y = 82, w = 52;
    poly(g, [[x + 2, y - 1], [x + w - 2, y - 1], [x + w + 1, y + 7], [x - 1, y + 7]], C.ink);
    poly(g, [[x + 3, y], [x + w - 3, y], [x + w, y + 6], [x, y + 6]], C.maderaHi);
    rect(g, x - 1, y + 7, w + 2, 4, C.ink); rect(g, x, y + 7, w, 3, C.madera);
    rect(g, x + w - 7, y + 10, 6, 9, C.ink); rect(g, x + w - 6, y + 10, 4, 8, C.maderaSh);  // pata derecha (la izquierda: libro y tableta)
    // las galeradas corregidas y la taza
    poly(g, [[x + 8, y + 1], [x + 34, y + 1], [x + 35, y + 5], [x + 7, y + 5]], C.papel);
    for (let i = 0; i < 5; i++) hline(g, x + 11 + i * 5, y + 3, 3, C.rojo);
    rect(g, x + 2, y - 2, 6, 6, C.ink); rect(g, x + 3, y - 1, 4, 4, '#ffffff'); px(g, x + 8, y, C.ink);
    // el boli muerto, tumbado («Todos vivos menos uno, que yace»): descolorido, el único que no es rojo vivo
    rect(g, x + 37, y + 3, 13, 3, C.ink); rect(g, x + 38, y + 4, 11, 1, '#a07a6a'); px(g, x + 49, y + 4, C.grisSh);
  }
  function bolis(g) {
    const bx = 286;
    for (const [dx, dy] of [[1, -5], [3, -7], [5, -4], [7, -6]]) { line(g, bx + 2 + (dx >> 1), 72, bx + dx, 72 + dy, C.rojo); px(g, bx + dx, 71 + dy, C.ink); }
    caja(g, bx, 71, 10, 11, C.gris, C.grisSh);
    rect(g, bx + 1, 74, 8, 3, C.rojo);
  }
  function libro(g) {
    const x = 244, y = 89, w = 28, h = 11;
    caja(g, x, y, w, h - 3, C.rojo, C.rojoSh);
    rect(g, x + 4, y + 1, 2, h - 5, C.laton); rect(g, x + w - 6, y + 1, 2, h - 5, C.laton);
    caja(g, x, y + h - 4, w, 4, C.papel, null);
    rect(g, x + 4, y - 3, 4, 3, C.ink); rect(g, x + 5, y - 3, 2, 3, C.maderaSh);              // la pata, encima
  }
  function tableta(g) {
    const x = 275, y = 88, w = 14, h = 12;
    caja(g, x, y, w, h, C.azul, C.azulSh);
    kit.micro(g, 'IA', x + (w >> 1), y + 3, '#ffffff', { align: 'center' });
    rect(g, x - 1, y - 3, w + 2, 3, C.ink); rect(g, x, y - 3, w, 2, C.maderaSh);
  }
  function cartel(g) {
    // (más bajo que el hotspot, 36-66: así los bolis del bote no lo tocan)
    const x = 248, y = 32, w = 50, h = 31;
    caja(g, x, y, w, h, '#fbf8ee', C.papelSh);
    cap(g, 'NO HABLO', x + 25, y + 3, C.rojo, { align: 'center' });
    cap(g, 'ANTES DEL', x + 25, y + 12, C.rojo, { align: 'center' });
    cap(g, 'CAFÉ.', x + 21, y + 22, C.rojo, { align: 'center' });
  }
  function archivo(g) {
    const x = 301, y = 38, w = 19, h = 60;
    rect(g, x - 1, y - 1, w + 1, h + 1, C.ink); rect(g, x, y, w, h, C.maderaSh);
    const lomos = [C.zocalo, C.rojoSh, C.paredSh, C.zocaloSh];
    for (let k = 0; k < 4; k++) {
      const sy = y + 3 + k * 14;
      for (let i = 0; i < 4; i++) rect(g, x + 2 + i * 4, sy, 3, 10, lomos[(i + k) % 4]);
      rect(g, x, sy + 10, w, 2, C.madera);
    }
  }
  function bulbos(g) {
    for (const bx of [96, 232]) { vline(g, bx, 15, 8, C.ink); rect(g, bx - 1, 22, 3, 2, C.tuboSh); rect(g, bx - 1, 24, 3, 4, '#fff2b0'); px(g, bx + 1, 27, C.laton); }
  }

  // ---------------------------------------------------------------- objetos con estado (mismos rects que el original)
  function mesaTeodoro(g) {
    const x = 100, y = DESK_Y, w = 68;
    poly(g, [[x + 2, y - 1], [x + w - 2, y - 1], [x + w + 1, y + 8], [x - 1, y + 8]], C.ink);
    poly(g, [[x + 3, y], [x + w - 3, y], [x + w, y + 7], [x, y + 7]], C.maderaHi);
    poly(g, [[x + 8, y + 1], [x + w - 8, y + 1], [x + w - 6, y + 6], [x + 6, y + 6]], C.zocalo);   // tapete verde
    rect(g, x - 1, y + 8, w + 2, 11, C.ink); rect(g, x, y + 8, w, 10, C.madera);
    rect(g, x, y + 17, w, 1, C.maderaSh);
    for (const dx of [4, w - 24]) { rect(g, x + dx, y + 10, 20, 6, C.maderaSh); rect(g, x + dx + 8, y + 12, 4, 1, C.laton); }
  }
  function fax(g, papel, t) {
    const x = FAX.x, y = FAX.y;
    // bandeja de entrada (detrás) y, con papel, el folio de pie
    if (papel) { caja(g, x + 5, y - 4, 16, 9, '#ffffff', C.papelSh); hline(g, x + 7, y - 2, 10, C.texto); hline(g, x + 7, y, 8, C.texto); }
    poly(g, [[x + 3, y + 1], [x + 22, y + 1], [x + 25, y + 6], [x + 1, y + 6]], C.ink);
    poly(g, [[x + 4, y + 2], [x + 21, y + 2], [x + 23, y + 5], [x + 3, y + 5]], C.grisSh);
    // cuerpo
    caja(g, x, y + 5, 26, 12, '#e4d8b4', '#b8a880');
    rect(g, x + 15, y + 8, 9, 4, C.ink); rect(g, x + 16, y + 9, 7, 2, papel ? '#9cf0a4' : '#4cc060');   // pantallita
    rect(g, x + 2, y + 13, 11, 2, C.ink);                                                              // la ranura
    rect(g, x + 3, y + 8, 7, 3, '#ffffff'); rect(g, x + 3, y + 8, 3, 1, C.azul);                       // la pegatina de Sistemas
    const blink = !papel && ((t || 0) % 1200) < 600;
    rect(g, x + 21, y + 13, 3, 2, papel ? '#4cc060' : blink ? '#ff5a40' : C.rojoSh);
    if (papel) {   // y la hoja que sale por delante
      caja(g, x + 3, y + 14, 10, 9, '#ffffff', C.papelSh);
      hline(g, x + 5, y + 17, 6, C.texto); hline(g, x + 5, y + 19, 4, C.texto);
    }
  }
  function telefono(g, descolgado) {
    const x = 131, y = 79;
    poly(g, [[x + 1, 85], [x + 15, 85], [x + 17, 94], [x - 1, 94]], C.ink);
    poly(g, [[x + 2, 86], [x + 14, 86], [x + 16, 93], [x, 93]], C.rojo);
    hline(g, x, 92, 17, C.rojoSh);
    if (!descolgado) {
      rect(g, x - 2, y + 1, 20, 7, C.ink); rect(g, x - 1, y + 2, 18, 5, C.rojo); rect(g, x + 4, y + 6, 8, 1, C.rojoSh);
      rect(g, x + 3, y + 7, 10, 2, C.ink);
    } else {
      rect(g, x + 1, y + 5, 3, 4, C.ink); rect(g, x + 12, y + 5, 3, 4, C.ink);
      rect(g, x + 6, 89, 4, 3, C.ink); rect(g, x + 7, 90, 2, 1, '#ffb030');                         // piloto: línea ocupada
    }
  }
  function tipometro(g) {
    const x0 = 135, y0 = 98, x1 = 161, y1 = 90;
    line(g, x0, y0 + 2, x1, y1 + 2, C.ink, 2);
    line(g, x0, y0, x1, y1, C.laton, 3);
    line(g, x0, y0 - 1, x1, y1 - 1, C.ink);
    for (let i = 2; i < 26; i += 3) { const xx = x0 + i, yy = Math.round(y0 + (y1 - y0) * i / 26); px(g, xx, yy, C.latonSh); }
  }
  function factura(g) {
    const x = 108, y = 57;
    caja(g, x, y, 9, 11, '#ffffff', null);
    for (let i = 0; i < 3; i++) hline(g, x + 2, y + 2 + i * 2, 5 - i, C.texto);
    rect(g, x + 2, y + 7, 5, 3, C.rojo);
  }
  function ochoLineas(g) {
    poly(g, [[64, 89], [73, 85], [76, 89], [67, 92]], '#ffffff');
    line(g, 64, 89, 73, 85, C.ink); line(g, 73, 85, 76, 89, C.ink);
    for (let i = 0; i < 3; i++) hline(g, 67 + i, 89 - i, 4 - i, C.texto);
  }
  function monton(g, n) {
    n = Number(n) || 0;
    if (n <= 0) return;
    const hoja = (x, y, w) => { rect(g, x - 1, y - 1, w + 2, 5, C.ink); rect(g, x, y, w, 3, '#ffffff'); hline(g, x + 2, y + 1, w - 5, C.texto); };
    if (n === 1) { hoja(77, 102, 10); return; }
    const capas = n < 10 ? 2 : n < 25 ? 4 : 7;
    for (let i = 0; i < capas; i++) hoja(75 + (i * 3) % 4, Math.round(104 - i * (n >= 25 ? 1.4 : 1.2)) - 1, 12 + (i % 2) * 2);
    if (n >= 25) for (let i = 0; i < 3; i++) hoja(86 + i * 6, 101 - (i & 1), 7);
  }
  function cuadernillo(g) {
    const x = 303, y = 64;
    caja(g, x, y, 14, 7, '#ffffff', null);
    rect(g, x + 1, y + 4, 12, 2, C.rojo);
    px(g, x + 3, y + 1, C.gris); px(g, x + 10, y + 1, C.gris);
  }
  function bobina(g) {
    // una bobina de papel prensa de pie, en el rincón (primer plano que no tapa a nadie)
    const cx = 13, base = 141, rx = 10, h = 20;
    rect(g, cx - rx - 1, base - h, rx * 2 + 2, h + 1, C.ink);
    rect(g, cx - rx, base - h, rx * 2, h, C.papel); rect(g, cx + rx - 3, base - h, 3, h, C.papelSh);
    rect(g, cx - rx, base - 8, rx * 2, 3, C.rojo);
    ellipse(g, cx, base - h, rx + 1, 4, C.ink); ellipse(g, cx, base - h, rx, 3, '#ffffff');
    ellipse(g, cx, base - h, 3, 1, C.papelSh); rect(g, cx - 1, base - h, 2, 1, C.maderaSh);
  }

  const L = art.layout;
  const swap = (id, o) => ({ ...L[id], ...o });
  const layout = {
    ...L,
    mesa_teodoro: swap('mesa_teodoro', { draw: (g) => mesaTeodoro(g) }),
    fax: swap('fax', { sprites: {
      sin_papel: (g, v, t) => fax(g, false, t), con_papel: (g, v, t) => fax(g, true, t), default: (g, v, t) => fax(g, false, t) } }),
    telefono_rojo: swap('telefono_rojo', { sprites: { colgado: (g) => telefono(g, false), descolgado: (g) => telefono(g, true), default: (g) => telefono(g, false) } }),
    tipometro: swap('tipometro', { draw: (g) => tipometro(g) }),
    factura_fax: swap('factura_fax', { draw: (g) => factura(g) }),
    papelera_teodoro: swap('papelera_teodoro', { draw: (g) => ochoLineas(g) }),
    monton_hojas: swap('monton_hojas', { draw: (g, v) => monton(g, v.flag('catacumba_monton')) }),
    cuadernillo: swap('cuadernillo', { draw: (g) => cuadernillo(g) }),
  };

  return {
    ...art,
    insertoFax: insertoFaxLimpio,
    layout,
    draw(g) {
      techo(g); pared(g); suelo(g); puerta(g);
      pilastras(g);
      rotuloZona(g, 205, 10, 'papel');
      galeradas(g); talleres(g); bulbos(g);
      camastro(g); papelera(g); silla(g);
      reloj(g); fotos(g); cajonera(g); faxEnmarcado(g); rotativa(g); lampara(g);
      archivo(g); mesaAurora(g); cartel(g); bolis(g); libro(g); tableta(g);
      navidad(g);
    },
    foreground(g) { bobina(g); },
    animate() {},
    overlay() {},
  };
}
