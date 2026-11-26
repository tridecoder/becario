// PANTALLA DE TÍTULO de «Becario al borde de un ataque de cierre»: el cartel de cine con fondo rojo. Letras de recorte
// (BECARIO / AL BORDE DE UN / ATAQUE DE CIERRE), Bruno de medio cuerpo recortado como una pegatina (con el móvil y la hoja
// de la página 7) y un collage con el fax, el reloj parado en las 20:59 y las croquetas. Abajo, la banda negra del menú.
// Lo registra content/game.js (`title.draw`); el menú, el pie y sus zonas de clic son los del motor (engine/screens.js),
// que pasa a `draw` dónde empieza el menú para que la banda se ajuste a tres o cuatro entradas.
// Sin texto hablado: título, menú, pie y el reloj de las 20:59.
import { rect, px, hline, vline, line, poly, ellipse, frameRect, ditherOverlay, hash2 } from '../engine/draw.js';
import { drawText, measure } from '../engine/font.js';

const L1 = 'BECARIO', L2 = 'AL BORDE DE UN', L3 = 'ATAQUE DE CIERRE';
/** Dónde va el menú (engine/screens.js): con tres entradas empieza en MENU_Y; con cuatro sube para no pisar el pie. */
export const MENU_Y = 150, PIE_Y = 187;

const ROJO = '#d84a30', ROJO_D = '#b83a24', TINTA = '#1a1210', SOMBRA = '#1a0606', CREMA = '#fff4d8', PAPEL = '#fffcf4';
const PAPELES = [[CREMA, TINTA], [TINTA, '#ffd23a'], ['#ffd23a', '#b8241c'], ['#2a8a8a', CREMA]];
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; };

// ================================================================== letras de recorte
/** Ancho total de una línea de letras recortadas (cada letra en su papel). */
function anchoRecorte(text, scale, pad, gap, wordGap) {
  let w = 0;
  for (const ch of text) w += ch === ' ' ? wordGap : measure(ch) * scale + pad * 2 + gap;
  return w - gap;
}
/** Una línea de letras de recorte: cada letra sobre su papel de color plano, un poco descolocada, con sombra dura.
 *  `yCap` = arriba de las mayúsculas. `papeles` = [[fondo, letra], …] por turno; `jit` = [dx, dy] por letra. */
function recorte(g, text, cx, yCap, scale, { pad = 3, gap = 2, wordGap = 8, papeles, jit, off = 3 }) {
  let x = Math.round(cx - anchoRecorte(text, scale, pad, gap, wordGap) / 2);
  let i = 0;
  for (const ch of text) {
    if (ch === ' ') { x += wordGap; continue; }
    const w = measure(ch) * scale, bw = w + pad * 2, bh = 7 * scale + pad * 2;
    const [dx, dy] = jit[i % jit.length], [bg, fg] = papeles[i % papeles.length];
    const bx = x + dx, by = yCap - pad + dy;
    // sombra dura y papel con las esquinas mordidas (una más que las otras: recortado a tijera)
    const papel = (ox, oy, c) => {
      rect(g, ox + 1, oy, bw - 2, bh, c); rect(g, ox, oy + 1, bw, bh - 2, c);
      if (i % 3 === 0) rect(g, ox + bw - 2, oy + bh - 2, 1, 1, c);
    };
    papel(bx + off, by + off, SOMBRA);
    papel(bx, by, bg);
    if (i % 2) { px(g, bx + bw - 1, by + 1, SOMBRA); px(g, bx + bw - 2, by, SOMBRA); }   // la esquina cortada
    drawText(g, ch, bx + pad, by + pad - 3 * scale, fg, { scale, outline: null });
    x += bw + gap; i++;
  }
}

/** Recorte de collage: lo que pinte `fn` dentro de [x, y, w, h], con borde de papel de 2 px y sombra dura. */
function collage(g, x, y, w, h, fn) {
  rect(g, x + 3, y + 3, w + 4, h + 4, SOMBRA);
  rect(g, x, y, w + 4, h + 4, PAPEL);
  g.save(); g.beginPath(); g.rect(x + 2, y + 2, w, h); g.clip();
  try { fn(g, x + 2, y + 2); } finally { g.restore(); }
}

/** Pegatina: lo que pinte `fn` en un lienzo de w × h, recortado con un borde de papel de 2 px y sombra dura. */
function pegatina(w, h, fn) {
  const fig = lienzo(w, h); fn(fig.getContext('2d'));
  const a = fig.getContext('2d').getImageData(0, 0, w, h).data;
  const lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  const out = lienzo(w + 6, h + 6), o = out.getContext('2d');
  const borde = new Uint8Array((w + 6) * (h + 6));
  for (let y = -3; y < h + 3; y++) for (let x = -3; x < w + 3; x++) {
    let b = false;
    for (let dy = -2; dy <= 2 && !b; dy++) for (let dx = -2; dx <= 2 && !b; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && lleno(x + dx, y + dy)) b = true;
    if (b) borde[(y + 3) * (w + 6) + x + 3] = 1;
  }
  const capa = (ox, oy, c) => { o.fillStyle = c; for (let y = 0; y < h + 6; y++) for (let x = 0; x < w + 6; x++) if (borde[y * (w + 6) + x] && x + ox < w + 6 && y + oy < h + 6) o.fillRect(x + ox, y + oy, 1, 1); };
  capa(3, 3, SOMBRA);
  capa(0, 0, PAPEL);
  o.drawImage(fig, 3, 3);
  return out;
}

// ================================================================== Bruno para el cartel (dibujado a propósito)
// Medio cuerpo, ~3,5 veces el sprite: el remolino castaño, sin gafas, camisa azul clara, la tarjeta roja colgada, el
// abrigo verde (#4a5a46, el de actors.js) y la correa de la mochila (#4a6070). Mira el móvil (en su derecha, alzado)
// con cara de apuro; en la izquierda, la hoja de la página 7. Luz por la izquierda: el abrigo en cinco tonos.
const B = {
  skin: '#e8b48c', skinD: '#c88e66', skinDD: '#9a6444', skinL: '#f6cca4',
  hair: '#6a4026', hairD: '#45260f', hairL: '#8e5a34',
  shirt: '#9cc8ec', shirtD: '#6e9cc8', shirtL: '#c8e2f8',
  coatH: '#7e957a', coatL: '#64775e', coat: '#4a5a46', coatD: '#38452f', coatDD: '#242c20', coatX: '#161b14',
  strap: '#4a6070', strapD: '#33434f', strapL: '#6a8294',
  boton: '#2a1e14', botonL: '#7a6a52',
  ink: TINTA, red: '#c83030', redD: '#8c1e1e',
};
const BW = 150, BH = 196, BOX = 6, BOY = 6;          // lienzo de Bruno y dónde cae su origen dentro
function brunoCartel(g) {
  const P = (x, y) => [BOX + x, BOY + y];
  const Q = (pts) => pts.map(([x, y]) => P(x, y));
  const X = (x) => BOX + x, Y = (y) => BOY + y;
  const L = (a, b, c, d, col, k) => line(g, X(a), Y(b), X(c), Y(d), col, k);

  // ---- el abrigo: cuerpo con volumen (luz por la izquierda, sombra propia a la derecha y bajo el brazo alzado)
  const torso = Q([[30, 70], [50, 60], [92, 60], [113, 71], [121, 190], [21, 190]]);
  poly(g, torso, (x) => { const u = x - BOX; return u < 38 ? B.coatL : u > 104 ? B.coatDD : u > 90 ? B.coatD : B.coat; });
  // tonos planos de cartel: la sombra que echa el brazo alzado y la del costado de la hoja
  poly(g, Q([[38, 68], [46, 66], [52, 84], [50, 118], [38, 124]]), B.coatD);
  L(38, 124, 50, 118, B.coatDD);
  // el cuello del abrigo, subido (de invierno), por detrás de la nuca
  poly(g, Q([[46, 64], [52, 50], [62, 54], [60, 62]]), B.coatL); L(52, 50, 46, 64, B.coatH);
  poly(g, Q([[96, 64], [90, 50], [80, 54], [82, 62]]), B.coatD); L(90, 50, 96, 64, B.coatDD);
  // la uve: camisa azul con el cuello de la camisa, y la tarjeta colgada del cordón rojo
  poly(g, Q([[56, 60], [86, 60], [74, 98], [68, 98]]), B.shirt);
  poly(g, Q([[62, 60], [71, 60], [71, 66]]), B.shirtD);
  poly(g, Q([[56, 59], [66, 59], [70, 66], [60, 70]]), B.shirtL); L(60, 70, 70, 66, B.shirtD);
  poly(g, Q([[76, 59], [86, 59], [82, 70], [72, 66]]), B.shirt); L(72, 66, 82, 70, B.shirtD);
  L(58, 62, 69, 88, B.red, 2); L(84, 62, 73, 88, B.red, 2); L(59, 63, 69, 86, B.redD); L(85, 63, 74, 86, B.redD);
  rect(g, X(64), Y(87), 14, 11, PAPEL); rect(g, X(64), Y(87), 14, 3, B.red); frameRect(g, X(64), Y(87), 14, 11, '#b4a68a');
  rect(g, X(66), Y(92), 4, 4, '#b4a68a'); hline(g, X(71), Y(93), 5, '#727682'); hline(g, X(71), Y(95), 4, '#b4a68a');
  // solapas anchas con muesca: la de la luz, clara con el canto brillante; la de la sombra, oscura
  poly(g, Q([[48, 62], [57, 60], [69, 100], [62, 104], [52, 84], [44, 74], [50, 72]]), B.coatH);
  L(62, 104, 52, 84, B.coatX); L(52, 84, 44, 74, B.coatX); L(44, 74, 50, 72, B.coatX);
  L(57, 60, 69, 100, B.coatDD); px(g, X(50), Y(72), B.coatDD); px(g, X(49), Y(73), B.coatDD);
  L(54, 84, 62, 100, B.coatL);
  poly(g, Q([[85, 60], [94, 62], [98, 72], [92, 73], [90, 84], [79, 104], [73, 100]]), B.coat);
  L(85, 60, 73, 100, B.coatH); L(94, 62, 98, 72, B.coat); L(98, 72, 90, 84, B.coatDD); L(90, 84, 79, 104, B.coatDD);
  // el cierre del abrigo: el delantero de la derecha monta sobre el otro (canto con luz) y tres botones
  L(73, 100, 72, 190, B.coatX); L(74, 101, 73, 190, B.coatH);
  for (const by of [108, 124, 140]) {
    ellipse(g, X(66), Y(by), 2.6, 2.6, B.boton); px(g, X(65), Y(by - 1), B.botonL); px(g, X(67), Y(by + 1), B.coatDD);
  }
  // los pliegues: tirantez del pecho hacia el brazo extendido, y la cintura
  for (const [a, b, c, d] of [[78, 108, 98, 96], [80, 116, 102, 106], [42, 120, 56, 112]]) { L(a, b, c, d, B.coatD); L(a, b - 1, c, d - 1, B.coatL); }
  L(30, 128, 64, 130, B.coatD); L(78, 130, 112, 128, B.coatDD);
  // bolsillos de solapa
  poly(g, Q([[32, 140], [56, 138], [57, 145], [33, 147]]), B.coatD); L(32, 140, 56, 138, B.coatH); L(33, 147, 57, 145, B.coatX);
  poly(g, Q([[82, 138], [106, 140], [105, 147], [81, 145]]), B.coatDD); L(82, 138, 106, 140, B.coat);
  // la correa de la mochila, por el hombro izquierdo (el del lado de la hoja), con su hebilla
  poly(g, Q([[90, 60], [97, 62], [106, 104], [99, 106]]), B.strap); L(97, 62, 106, 104, B.strapD); L(90, 60, 99, 106, B.strapL);
  rect(g, X(99), Y(84), 7, 5, '#a8a8b0'); rect(g, X(101), Y(85), 3, 3, B.strap);
  // la silueta, con trazo oscuro (el cartel es de colores planos)
  L(30, 70, 50, 60, B.coatH); L(92, 60, 113, 71, B.coatD); L(113, 71, 121, 190, B.coatX);

  // ---- brazo izquierdo (a la derecha del cartel): extendido hacia afuera, con la hoja de la página 7
  poly(g, Q([[100, 66], [114, 70], [130, 100], [126, 112], [114, 112], [102, 86]]), (x) => (x < X(112) ? B.coat : B.coatD));
  L(100, 66, 114, 70, B.coatL); L(114, 70, 130, 100, B.coatL); L(102, 86, 114, 112, B.coatX); L(126, 112, 130, 100, B.coatDD);
  L(108, 92, 120, 98, B.coatDD); L(110, 98, 122, 104, B.coatDD); L(108, 91, 120, 97, B.coatL);      // el pliegue del codo
  // el puño del abrigo y un filo de camisa
  poly(g, Q([[118, 98], [131, 92], [134, 98], [121, 104]]), B.coatD); L(118, 98, 131, 92, B.coatL);
  poly(g, Q([[121, 94], [131, 89], [132, 92], [122, 97]]), B.shirt);
  // la hoja (un poco torcida): cabecera, columnas y el 7 grande rodeado a rotulador rojo
  poly(g, Q([[104, 26], [136, 22], [140, 84], [108, 88]]), '#f6f1e2');
  L(108, 88, 140, 84, '#b4a68a'); L(136, 22, 140, 84, '#d2c6a8'); L(104, 26, 108, 88, '#e8dfc6');
  L(107, 29, 135, 25, B.ink, 2);
  // el número de página, en su pestaña roja (como en las páginas del periódico) y subrayado a rotulador
  poly(g, Q([[116, 30], [134, 28], [136, 52], [118, 54]]), B.red); L(118, 54, 136, 52, B.redD);
  drawText(g, '7', X(119), Y(32) - 9, PAPEL, { scale: 3, outline: null, bold: true });
  L(108, 50, 114, 49, '#92856e'); L(108, 46, 114, 45, '#92856e'); L(108, 42, 114, 41, '#92856e');
  for (let k = 0; k < 6; k++) L(109, 58 + k * 4, 121, 57 + k * 4, '#92856e');
  for (let k = 0; k < 6; k++) L(124, 58 + k * 4, 137, 56 + k * 4, '#92856e');
  L(110, 34, 113, 34, '#92856e'); L(110, 38, 113, 38, '#92856e');
  // la mano que la sujeta (pulgar por delante)
  rect(g, X(122), Y(82), 12, 10, B.skin); rect(g, X(121), Y(84), 2, 6, B.skinD); hline(g, X(122), Y(91), 12, B.skinD);
  rect(g, X(119), Y(80), 8, 3, B.skin); px(g, X(119), Y(80), B.skinL); hline(g, X(119), Y(83), 8, B.skinD);
  for (const fy of [85, 88]) hline(g, X(128), Y(fy), 5, B.skinD);

  // ---- brazo derecho (a la izquierda del cartel): alzado, el móvil delante de la cara
  poly(g, Q([[28, 70], [44, 66], [42, 92], [30, 112], [14, 108], [8, 96]]), (x) => (x < X(26) ? B.coatL : B.coat));
  L(8, 96, 28, 70, B.coatH); L(44, 66, 42, 92, B.coatX); L(42, 92, 30, 112, B.coatDD); L(30, 112, 14, 108, B.coatDD);
  L(18, 100, 30, 104, B.coatD); L(20, 96, 32, 100, B.coatD);                                         // el codo
  poly(g, Q([[8, 96], [21, 99], [25, 62], [13, 60]]), (x) => (x < X(15) ? B.coatL : x > X(21) ? B.coatD : B.coat));
  L(13, 60, 8, 96, B.coatH); L(21, 99, 25, 62, B.coatDD); L(14, 80, 22, 78, B.coatD);
  rect(g, X(11), Y(55), 15, 7, B.coatD); hline(g, X(11), Y(55), 15, B.coatL); hline(g, X(11), Y(61), 15, B.coatDD);   // el puño
  rect(g, X(13), Y(53), 11, 2, B.shirt);
  rect(g, X(13), Y(44), 11, 10, B.skin); vline(g, X(23), Y(45), 8, B.skinD);                                        // la mano
  // el móvil: la pantalla hacia el público (correo, un aviso rojo)
  rect(g, X(8), Y(12), 18, 34, B.ink); frameRect(g, X(8), Y(12), 18, 34, '#3e414c');
  rect(g, X(10), Y(16), 14, 26, '#406ebc'); rect(g, X(10), Y(16), 14, 4, '#2c5098');
  for (let k = 0; k < 4; k++) { rect(g, X(11), Y(22 + k * 5), 3, 3, '#c8def6'); hline(g, X(15), Y(23 + k * 5), 8, '#90b8e8'); }
  rect(g, X(20), Y(10), 7, 7, '#e83a2a'); px(g, X(23), Y(12), '#ffffff'); px(g, X(23), Y(13), '#ffffff'); px(g, X(23), Y(15), '#ffffff');
  for (const fy of [34, 38, 42]) { rect(g, X(6), Y(fy), 4, 3, B.skin); hline(g, X(6), Y(fy + 2), 4, B.skinD); }     // los dedos por el canto
  rect(g, X(24), Y(38), 4, 6, B.skin); vline(g, X(27), Y(38), 6, B.skinD);                                         // el pulgar

  // ---- cuello y cabeza
  rect(g, X(62), Y(52), 18, 10, B.skinD); hline(g, X(62), Y(52), 18, B.skinDD);
  poly(g, Q([[50, 22], [90, 22], [92, 40], [86, 54], [74, 58], [62, 56], [52, 48], [48, 36]]), (xx, yy) => (xx > X(84) ? B.skinD : xx < X(54) && yy < Y(40) ? B.skinL : B.skin));
  rect(g, X(45), Y(32), 5, 10, B.skin); px(g, X(46), Y(34), B.skinD); vline(g, X(47), Y(35), 4, B.skinD);          // orejas
  rect(g, X(90), Y(32), 5, 10, B.skinD); vline(g, X(92), Y(35), 4, B.skinDD);
  // pelo: casquete castaño con flequillo de lado y el remolino de punta
  poly(g, Q([[46, 34], [44, 20], [52, 10], [70, 6], [88, 10], [96, 20], [94, 34], [90, 26], [80, 22], [66, 24], [56, 22], [50, 28]]), (xx, yy) => (yy < Y(12) ? B.hairL : xx > X(86) ? B.hairD : B.hair));
  poly(g, Q([[52, 22], [70, 22], [62, 30]]), B.hair);
  for (const [a, b] of [[56, 14], [64, 12], [74, 12], [82, 15]]) L(a, b, a + 4, b + 6, B.hairD);
  poly(g, Q([[66, 8], [70, -2], [76, -4], [74, 2], [78, 8]]), B.hair); L(70, -2, 76, -4, B.hairL);
  hline(g, X(66), Y(8), 12, B.hairD);
  // cejas de apuro, ojos muy abiertos mirando al móvil, nariz y la mueca de dientes apretados
  L(54, 33, 63, 29, B.hairD, 2); L(75, 29, 84, 33, B.hairD, 2);
  rect(g, X(55), Y(36), 8, 7, PAPEL); rect(g, X(75), Y(36), 8, 7, PAPEL);
  rect(g, X(55), Y(38), 4, 4, '#3a2418'); rect(g, X(75), Y(38), 4, 4, '#3a2418');
  px(g, X(56), Y(38), '#ffffff'); px(g, X(76), Y(38), '#ffffff');
  hline(g, X(55), Y(35), 8, B.skinDD); hline(g, X(75), Y(35), 8, B.skinDD);
  vline(g, X(69), Y(40), 6, B.skinD); hline(g, X(67), Y(46), 4, B.skinDD);
  rect(g, X(61), Y(50), 16, 5, '#5a1a1a'); hline(g, X(62), Y(51), 14, PAPEL); hline(g, X(62), Y(53), 14, '#e8dfc6');
  for (let k = 0; k < 4; k++) vline(g, X(65 + k * 3), Y(51), 3, '#b4a68a');
  px(g, X(60), Y(50), B.skinDD); px(g, X(77), Y(49), B.skinDD);
  ditherOverlay(g, X(52), Y(44), 7, 4, '#e07a62', 0.5); ditherOverlay(g, X(81), Y(44), 6, 4, '#c86a52', 0.5);
  // la gota de sudor
  poly(g, Q([[98, 26], [101, 33], [98, 37], [95, 33]]), '#c8def6'); px(g, X(97), Y(31), '#ffffff'); hline(g, X(96), Y(37), 3, '#6292d4');
  poly(g, Q([[100, 14], [102, 18], [100, 20], [98, 18]]), '#c8def6');
}

// ================================================================== el atrezzo del collage
function fax(g, x, y) {               // 50 × 30: la máquina beige con la hoja saliendo por arriba
  rect(g, x, y, 50, 30, '#3a6a8a'); hline(g, x, y + 29, 50, '#2c5470');
  rect(g, x + 13, y + 1, 26, 12, PAPEL); vline(g, x + 38, y + 1, 12, '#d2c6a8');                 // la hoja
  for (let k = 0; k < 3; k++) hline(g, x + 15, y + 3 + k * 3, 14 + (k * 7) % 9, '#4e463c');
  rect(g, x + 2, y + 11, 46, 17, '#f2c8a0'); hline(g, x + 2, y + 11, 46, '#fae0c0'); hline(g, x + 2, y + 27, 46, '#b4906c');
  rect(g, x + 10, y + 10, 32, 3, '#6e6454');                                                       // la ranura
  rect(g, x + 11, y + 15, 14, 5, '#1e3a28'); hline(g, x + 12, y + 17, 6, '#8af0a0');              // la pantallita
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) rect(g, x + 29 + j * 5, y + 14 + k * 4, 4, 3, '#b4a68a');
  rect(g, x + 1, y + 12, 7, 16, '#3e414c'); rect(g, x + 2, y + 13, 2, 14, '#565a66');              // el auricular
  rect(g, x + 1, y + 11, 8, 3, '#565a66'); rect(g, x + 1, y + 25, 8, 3, '#565a66');
}
function relojFondo(g, x, y) {        // 52 × 24: el LCD de los relojes del edificio (los segmentos apagados)
  rect(g, x, y, 52, 24, '#0c0606'); frameRect(g, x + 1, y + 1, 50, 22, '#2a1612');
  drawText(g, '88:88', x + 26, y + 5 - 6, '#2a0e0a', { align: 'center', scale: 2, outline: null });
}
function relojCartel(g, x, y, t) {    // parado en las 20:59; parpadean los dos puntos (como todos los relojes del juego)
  const on = Math.floor(t / 700) % 2 === 0;
  drawText(g, on ? '20:59' : '20 59', x + 26, y + 5 - 6, '#ff5a3a', { align: 'center', scale: 2, outline: null });
}
/** Una croqueta vista de lado: un cilindro corto de puntas redondas (w × h), rebozado granulado; luz por arriba. */
function unaCroqueta(g, x, y, w, h, s) {
  const r = h / 2;
  const dentro = (xx, yy) => {
    const cy = y + r, dx = xx + 0.5 < x + r ? x + r - (xx + 0.5) : xx + 0.5 > x + w - r ? xx + 0.5 - (x + w - r) : 0;
    return Math.hypot(dx, yy + 0.5 - cy) <= r;
  };
  for (let yy = y; yy < y + h + 2; yy++) for (let xx = x + 1; xx < x + w + 1; xx++)           // su sombra en el plato
    if (dentro(xx - 1, yy - 2) && !dentro(xx, yy)) px(g, xx, yy, '#b4c0c4');
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    if (!dentro(xx, yy)) continue;
    const borde = !dentro(xx - 1, yy) || !dentro(xx + 1, yy) || !dentro(xx, yy - 1) || !dentro(xx, yy + 1);
    const v = (yy + 0.5 - y) / h, hh = hash2(xx, yy, s);
    let c = v < 0.3 ? '#e2a452' : v < 0.68 ? '#c47c34' : '#9a5622';
    if (hh < 0.2) c = v < 0.5 ? '#f6d08a' : '#d89a4c';                                     // el pan rallado, a granos
    else if (hh > 0.84) c = v < 0.5 ? '#b06a2c' : '#74401a';
    if (borde) c = v < 0.4 ? '#a86224' : '#5e3214';
    px(g, xx, yy, c);
  }
  hline(g, x + r, y + 2, w - h - 1, '#fae2a8');                                              // el brillo de la fritura
}
function croquetas(g, x, y) {         // 48 × 30: dos croquetas en su plato, la de delante pinchada con un palillo
  rect(g, x, y, 48, 30, '#2a8a8a'); ditherOverlay(g, x, y + 22, 48, 8, '#1e6e6e', 0.5);
  ellipse(g, x + 24, y + 21, 23, 8, '#9ab0b8'); ellipse(g, x + 24, y + 20, 22, 7.5, PAPEL);
  ellipse(g, x + 24, y + 20, 15, 4.5, '#e6eef0'); hline(g, x + 10, y + 27, 28, '#c4d2d8');
  unaCroqueta(g, x + 21, y + 9, 21, 11, 11);                                                   // la de atrás
  unaCroqueta(g, x + 6, y + 13, 22, 12, 3);                                                    // la de delante
  line(g, x + 17, y + 16, x + 24, y + 1, '#e8d0a0'); line(g, x + 18, y + 16, x + 25, y + 1, '#b8946a');   // el palillo
  rect(g, x + 23, y, 3, 2, '#e8d0a0');
}

// ================================================================== el cartel (en caché); el reloj y la banda, en cada fotograma
const FAX = [6, 68, 50, 30], RELOJ = [64, 72, 52, 24], CROQ = [124, 69, 48, 30];
const BRUNO_X = 168, BRUNO_Y = 8;
let cache = null;
function pintaCartel(g) {
  rect(g, 0, 0, 320, 200, ROJO);
  // rayos de sol de cartel (dos tonos planos del mismo color, desde detrás de Bruno)
  const cx = 246, cy = 50;
  for (let k = 0; k < 14; k += 2) {
    const a0 = k / 14 * Math.PI * 2, a1 = (k + 1) / 14 * Math.PI * 2;
    poly(g, [[cx, cy], [cx + Math.cos(a0) * 400, cy + Math.sin(a0) * 400], [cx + Math.cos(a1) * 400, cy + Math.sin(a1) * 400]], ROJO_D);
  }
  // Bruno, recortado como una pegatina, detrás de la última línea del título
  g.drawImage(pegatina(BW, BH, brunoCartel), BRUNO_X - BOX - 3, BRUNO_Y - BOY - 3);
  // título: BECARIO (grande), AL BORDE DE UN (cinta), ATAQUE DE CIERRE (grande, por delante de Bruno)
  recorte(g, L1, 88, 8, 4, { pad: 3, gap: 2, papeles: PAPELES, jit: [[0, 0], [1, 2], [-1, -1], [0, 2], [1, -1], [0, 1], [-1, 2]] });
  const w2 = measure(L2) * 2 + 10;
  const x2 = 88 - Math.round(w2 / 2) + 4, y2 = 47;
  rect(g, x2 + 3, y2 + 3, w2, 18, SOMBRA);
  rect(g, x2, y2, w2, 18, TINTA); px(g, x2, y2, ROJO); px(g, x2 + w2 - 1, y2 + 17, SOMBRA);
  drawText(g, L2, x2 + 5, y2 + 2 - 6 + 2, CREMA, { scale: 2, outline: null });
  // collage: el fax con su hoja, el reloj de las 20:59 (los dígitos los pinta el fotograma) y las croquetas
  collage(g, FAX[0], FAX[1], FAX[2], FAX[3], fax);
  collage(g, RELOJ[0], RELOJ[1], RELOJ[2], RELOJ[3], relojFondo);
  collage(g, CROQ[0], CROQ[1], CROQ[2], CROQ[3], croquetas);
  recorte(g, L3, 162, 109, 3, { pad: 2, gap: 1, wordGap: 7, papeles: [PAPELES[1], PAPELES[0], PAPELES[2], PAPELES[0], PAPELES[3]],
    jit: [[0, 0], [0, 1], [0, -1], [0, 1], [0, 0], [0, 1], [0, 0], [0, 1], [0, -1], [0, 1], [0, 0], [0, 1], [0, 0], [0, -1]] });
}
/** `menu.y` = dónde empieza el menú del motor (y de la primera entrada): la banda negra empieza 6 px por encima del texto. */
export function drawTitulo(g, t, menu = {}) {
  if (!cache) { cache = lienzo(320, 200); pintaCartel(cache.getContext('2d')); }
  g.drawImage(cache, 0, 0);
  relojCartel(g, RELOJ[0] + 2, RELOJ[1] + 2, t);
  // la banda negra de los créditos del cartel: el menú y el pie, ajustada a lo que lleve el menú
  const top = (menu.y ?? MENU_Y) - 3;
  rect(g, 0, top, 320, 200 - top, '#140c0a'); hline(g, 0, top, 320, CREMA); hline(g, 0, top + 2, 320, ROJO);
}
