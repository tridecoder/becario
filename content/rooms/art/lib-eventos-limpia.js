// ARTE de la Sala Polivalente (`eventos`, 512 px con scroll). Misma
// geometría, mismos hotspots, walkboxes, entradas, estados y posiciones que eventos.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: pared CIRUELA lisa con paneles, techo técnico negro con la barra de focos, moqueta AZUL NOCHE con las
//     líneas del pasillo (el único patrón: unas pocas, grandes); acentos: el rojo de la alfombra y de las sillas, el oro
//     del gong y de los postes, el lila que entra por la puerta del Ecosistema y el rojo de la cuenta atrás;
//   · cada cosa que un «Mirar» describe sigue ahí: la puerta entornada con sus ojos de buey, el photocall (truss, pared
//     de logos y «ESPACIO PREMIUM PARA TU CARA»), la alfombra roja con sus postes, el aro de luz, los flight cases
//     («FRÁGIL», «5 MIN» y el rollo de cinta), el foco que parpadea, la cuenta atrás clavada en 00:05:00, la pancarta (sus
//     tres estados), el gong y su mazo, el atril con el micro y el discurso, el pulsador rojo «APAGADO», las ciento once
//     sillas (la del «RESERVADO» y la cruz vacía de la 112), la mesa de sonido (doce faders, el pósit «NO TOCAR» y el
//     cargador de walkies), la trituradora del rider (y el álbum en su boca), la mesa de acreditaciones (la lista y su
//     folio nuevo), las cajas de lanyards, el álbum de Eventos, el catering con la campana y el «21:30», las cruces de
//     cinta (una con mi nombre) y el cartel de la sala;
//   · Navidad: el espumillón pelado sobre la mesa de sonido;
//   · fuera el atrezo mudo y la luz pintada: los conos, velos, bruma y charcos de los focos, el brillo de las lentes, los
//     cables en catenaria, las cadenas, los monitores de cuña, la escalerita, las chispas de la alfombra y el viñeteado.
import { rect, hline, vline, line, poly, ellipse, px, label } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, espumillon, placaSala, umbral } from './lib-limpio.js';

const C = {
  techo: '#140c1c', truss: '#6a6c74', trussHi: '#9a9ca4',
  pared: '#6a4a86', paredSh: '#563a6e', panel: '#5e4078', zocalo: '#3a2648',      // ciruela CLARO: salón de actos, no cueva
  moqueta: '#2e3a6a', moquetaSh: '#26305a', pasillo: '#46549a',
  lila: '#b8b2d6', lilaSh: '#8c88b4', ciruela: '#4c3262', ciruelaSh: '#2a1a3a',
  lona: '#f4f2fa', lonaSh: '#d4d0e4', premium: '#6a4a8a',
  rojo: '#cc2c20', rojoSh: '#8a1a14', oro: '#e2b444', oroSh: '#a37e1e',
  telon: '#24202c', telonSh: '#18141e', tarima: '#6a4428', silla: '#a82a2a', sillaSh: '#6a1818', sillaFondo: '#7a2020',
  cinta: '#b8b8b0', cintaSh: '#8a8a86', negro: '#24222a', cromo: '#c8cad2',
  calido: '#fff0c0', magenta: '#ff8ad8', hielo: '#a8ccff', verdeNeon: '#a8f07a',
};

export function eventosLimpia(art, G) {
  const { W, FL, AISLE_X, ROWS, PER_SIDE, chairX, RES, CRUZ, CRUZ_X, CRUZ_Y, TRIT, drawCountdown } = G;

  // ---------------------------------------------------------------- utilidades
  /** Foco PAR colgado de la barra: horquilla, cuerpo y lente (encendida del color del gel, o apagada). */
  function foco(g, x, y, { dir = 0, on = true, gel = C.calido } = {}) {
    rect(g, x - 4, y - 2, 9, 1, C.trussHi); vline(g, x - 4, y - 2, 5, C.trussHi); vline(g, x + 4, y - 2, 5, C.trussHi);
    caja(g, x - 3 + dir, y, 8, 9, C.negro, null);
    rect(g, x - 2 + dir, y + 7, 6, 2, on ? gel : '#3a3c44');
  }
  const cruz = (g, x, y, s = 3) => { line(g, x - s, y - 1, x + s, y + 1, C.cinta); line(g, x - s, y + 1, x + s, y - 1, C.cinta); };

  // ---------------------------------------------------------------- fondo
  function techo(g) {
    rect(g, 0, 0, W, 17, C.techo);
    // la barra de focos: un truss liso de lado a lado
    rect(g, 0, 4, W, 8, C.truss); rect(g, 0, 6, W, 4, '#3a3c44'); hline(g, 0, 4, W, C.trussHi); hline(g, 0, 12, W, L.ink);
    for (let x = 0; x < W; x += 16) vline(g, x, 6, 4, C.truss);
    hline(g, 0, 16, W, L.ink);
  }
  function pared(g) {
    rect(g, 0, 17, W, FL - 17, C.pared); rect(g, 0, 17, W, 3, C.paredSh);
    for (let x = 0; x < W; x += 64) vline(g, x, 20, FL - 26, C.panel);
    rect(g, 0, FL - 6, W, 6, C.zocalo); hline(g, 0, FL - 6, W, C.ciruela); hline(g, 0, FL, W, L.ink);
  }
  function suelo(g) {
    rect(g, 0, FL + 1, W, 144 - FL - 1, C.moqueta); rect(g, 0, FL + 1, W, 4, C.moquetaSh);
    // las líneas del pasillo, que fugan hacia el escenario, y la línea de la zona de paso
    for (const xb of [AISLE_X - 9, AISLE_X + 9]) line(g, xb + (xb < AISLE_X ? 2 : -2), FL + 2, xb + (xb < AISLE_X ? -6 : 6), 143, C.pasillo);
    // la zona de paso, delante de las sillas: una banda de moqueta más clara con su línea de cinta
    rect(g, 0, 132, W, 12, '#38467e'); hline(g, 0, 132, W, C.pasillo);
    for (let x = 196; x < 360; x += 9) hline(g, x, 141, 4, C.cinta);
  }
  function puerta(g) {
    // la doble hoja ciruela con ojos de buey (la misma que se ve desde Marketing), entornada: por la rendija entra lila
    const x = 5, y = 30, w = 29, h = FL - 30, hw = w >> 1;
    rect(g, x - 4, y - 4, w + 8, h + 4, L.ink); rect(g, x - 3, y - 3, w + 6, h + 3, C.truss);
    for (const [dx, dw] of [[0, hw], [hw, w - hw]]) {
      rect(g, x + dx, y, dw, h, C.ciruela); rect(g, x + dx + dw - 2, y, 2, h, C.ciruelaSh);
      const ox = x + dx + (dw >> 1), oy = y + 13;
      ellipse(g, ox, oy, 5, 5, L.ink); ellipse(g, ox, oy, 4, 4, C.trussHi); ellipse(g, ox, oy, 3, 3, C.lila);
      rect(g, x + dx + 2, y + 27, dw - 4, 2, C.trussHi);
    }
    vline(g, x + hw, y + 2, h - 4, C.lila);
    umbral(g, x - 2, FL + 1, w + 4, 6, kit.DEPTO.marketing.c);
    poly(g, [[x + hw - 1, FL + 1], [x + hw + 1, FL + 1], [x + hw + 12, 143], [x + hw + 3, 143]], '#3e4a86');   // la luz lila, por la moqueta
  }
  function photocall(g) {
    sombra(g, 95, 99, 54, 2);
    for (const tx of [44, 141]) {                                                               // las dos torres del truss
      rect(g, tx - 1, 19, 8, FL - 18, L.ink); rect(g, tx, 20, 6, FL - 20, C.truss); vline(g, tx + 2, 20, FL - 20, '#3a3c44');
      caja(g, tx - 2, FL - 2, 10, 3, C.trussHi, null);
    }
    rect(g, 43, 19, 105, 8, L.ink); rect(g, 44, 20, 103, 6, C.truss); hline(g, 44, 22, 103, '#3a3c44');
    // la pared de logos: lona blanca con una rejilla de logos de colores, y el hueco
    const fx = 50, fy = 26, fw = 91, fh = FL - 28;
    rect(g, fx, fy, fw, fh, C.lona); rect(g, fx + fw - 3, fy, 3, fh, C.lonaSh);
    const cs = ['#d05a8a', '#2aa0a0', C.oro, '#3a64b0', '#e07a2c', '#7a4ac8', C.rojo, '#4a4c56'];
    const hole = (i, j) => i >= 2 && i <= 7 && j >= 1 && j <= 5;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 10; i++) {
      if (hole(i, j)) continue;
      const cx = fx + 5 + i * 9, cy = fy + 6 + j * 9, c = cs[(i * 3 + j * 5) % cs.length];
      if ((i + j) % 3 === 0) ellipse(g, cx, cy, 3, 3, c); else if ((i + j) % 3 === 1) rect(g, cx - 3, cy - 2, 6, 5, c); else poly(g, [[cx - 3, cy + 2], [cx + 3, cy + 2], [cx, cy - 3]], c);
    }
    const hx = fx + 19, hy = fy + 12, hw = 54, hh = 45;
    rect(g, hx, hy, hw, hh, '#fbfaff');
    for (let i = 0; i < hw; i += 4) { hline(g, hx + i, hy, 2, C.premium); hline(g, hx + i, hy + hh - 1, 2, C.premium); }
    for (let i = 0; i < hh; i += 4) { vline(g, hx, hy + i, 2, C.premium); vline(g, hx + hw - 1, hy + i, 2, C.premium); }
    const mx = hx + hw / 2;
    // «ESPACIO PREMIUM PARA TU CARA», en la fuente del juego (legible), una palabra por línea
    ['ESPACIO', 'PREMIUM', 'PARA TU', 'CARA'].forEach((t, i) => label(g, t, mx, hy + 1 + i * 11, i === 3 ? C.rojo : C.premium, { align: 'center' }));
  }
  function alfombra(g) {
    const L0 = 60, R0 = 130, L1 = 38, R1 = 152;
    poly(g, [[L0, FL + 1], [R0, FL + 1], [R1, 143], [L1, 143]], C.oro);
    poly(g, [[L0 + 2, FL + 1], [R0 - 2, FL + 1], [R1 - 3, 143], [L1 + 3, 143]], C.rojo);
    poly(g, [[L0 + 2, FL + 1], [R0 - 2, FL + 1], [R0 - 1, FL + 5], [L0 + 1, FL + 5]], C.rojoSh);
  }
  function postes(g) {
    for (const pair of [[[60, 108], [52, 124]], [[132, 108], [140, 124]]]) {
      for (const [sx, sy] of pair) {
        sombra(g, sx + 1, sy, 4, 1);
        rect(g, sx - 1, sy - 15, 4, 15, L.ink); rect(g, sx, sy - 14, 2, 13, C.oro);
        ellipse(g, sx + 1, sy - 15, 2, 2, C.oro); ellipse(g, sx + 1, sy - 1, 3, 1, C.oroSh);
      }
      const [[ax, ay], [bx, by]] = pair, n = Math.abs(by - ay) + Math.abs(bx - ax);
      for (let i = 0; i <= n; i++) { const t = i / n; rect(g, Math.round(ax + 1 + (bx - ax) * t), Math.round(ay - 12 + (by - ay) * t + Math.sin(t * Math.PI) * 4), 1, 2, C.rojoSh); }
    }
  }
  function aro(g) {
    const cx = 162, cy = 46;
    ellipse(g, cx, cy, 12, 12, L.ink); ellipse(g, cx, cy, 11, 11, '#fbf8ee'); ellipse(g, cx, cy, 7, 7, L.ink); ellipse(g, cx, cy, 6, 6, C.pared);
    caja(g, cx - 3, cy - 4, 7, 9, L.negro, null);                                              // el móvil, apagado
    rect(g, cx - 1, cy + 11, 3, 30, L.ink); rect(g, cx, cy + 11, 1, 30, C.trussHi);
    line(g, cx, cy + 40, cx - 8, FL + 1, C.trussHi); line(g, cx, cy + 40, cx + 9, FL + 1, C.trussHi); line(g, cx, cy + 40, cx, FL + 2, C.trussHi);
  }
  function flightCases(g) {
    sombra(g, 190, FL, 16, 2);
    for (const [x, y, w, h, t] of [[177, 78, 26, 20, 'FRÁGIL'], [179, 62, 22, 16, '5 MIN']]) {
      caja(g, x, y, w, h, '#3a3c44', '#24262c');
      for (const [cx, cy] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) rect(g, cx, cy, 3, 3, C.trussHi);
      kit.micro(g, t, x + (w >> 1), y + (h >> 1) - 2, L.papel, { align: 'center' });
    }
    ellipse(g, 186, 59, 5, 3, L.ink); ellipse(g, 186, 59, 4, 2, C.cinta); ellipse(g, 186, 59, 2, 1, '#3a3c44');   // el rollo de cinta, encima
  }
  function escenario(g) {
    const x0 = 204, x1 = 346, top = 82;
    // el telón negro, liso, con unos pocos pliegues y sus piernas laterales
    rect(g, x0 - 4, 16, x1 - x0 + 8, top - 16, C.telon);
    for (let x = x0 + 8; x < x1; x += 18) vline(g, x, 18, top - 18, C.telonSh);
    rect(g, x0 - 6, 15, x1 - x0 + 12, 3, L.ink);
    // la tarima, con su faldón y la cinta de borde
    rect(g, x0 - 3, top - 1, x1 - x0 + 6, FL - top + 1, L.ink);
    rect(g, x0 - 2, top, x1 - x0 + 4, 4, C.tarima); hline(g, x0 - 2, top, x1 - x0 + 4, L.maderaHi);
    rect(g, x0 - 2, top + 4, x1 - x0 + 4, FL - top - 4, C.telonSh); hline(g, x0 - 2, top + 4, x1 - x0 + 4, C.oro);
    // el micro de pie, en el centro
    const sx = 268;
    vline(g, sx, 58, top - 58, C.trussHi); line(g, sx, top - 1, sx - 4, top + 1, C.trussHi); line(g, sx, top - 1, sx + 4, top + 1, C.trussHi);
    line(g, sx, 58, sx + 5, 54, C.trussHi); caja(g, sx + 4, 51, 4, 4, '#3a3c44', null);
  }
  function pancarta(g, view) {
    const a2 = view && view.flag('acto_2_iniciado'), pres = view && view.flag('inigo_presentado');
    // en la fuente del juego (legible): «BIENVENIDOS A» y, debajo, el nombre del acto (tapado con cinta)
    const x = 240, y = 38, w = 82, h = pres || a2 ? 26 : 15;
    for (const ax of [x + 4, x + w - 5]) vline(g, ax, 34, 4, C.trussHi);
    caja(g, x, y, w, h, '#f4eedc', '#cdbf9a');
    label(g, 'BIENVENIDOS A', x + 3, y + 2, C.rojo);
    const cinta = (tx, ty, tw, th) => { rect(g, tx, ty, tw, th, C.cintaSh); rect(g, tx + 1, ty + 1, tw - 2, th - 2, C.cinta); };
    if (a2) { cinta(x + 69, y + 2, 12, 11); cinta(x + 3, y + 13, w - 6, 11); }
    else if (pres) label(g, 'PLAN CERO PAPEL', x + w / 2, y + 13, C.rojo, { align: 'center' });
    else cinta(x + 69, y + 2, 12, 11);
  }
  function gong(g) {
    const cx = 220, cy = 63;
    for (const px0 of [206, 232]) { rect(g, px0 - 1, 44, 5, 40, L.ink); rect(g, px0, 44, 3, 39, L.madera); }
    rect(g, 203, 41, 35, 5, L.ink); rect(g, 204, 42, 33, 3, L.maderaHi);
    line(g, cx - 6, 45, cx - 6, 50, L.papelSh); line(g, cx + 6, 45, cx + 6, 50, L.papelSh);
    ellipse(g, cx, cy, 13, 13, L.ink); ellipse(g, cx, cy, 12, 12, C.oro); ellipse(g, cx + 2, cy + 2, 9, 9, C.oroSh); ellipse(g, cx, cy, 5, 5, C.oro);
    line(g, 234, 80, 239, 74, L.maderaHi, 2); ellipse(g, 240, 73, 3, 3, L.ink); ellipse(g, 240, 73, 2, 2, L.papel);   // el mazo
  }
  function atril(g) {
    const x = 322, y = 60;
    polyC(g, [[x, y], [x + 18, y], [x + 16, 84], [x + 2, 84]], L.madera);
    rect(g, x + 12, y + 1, 4, 22, L.maderaSh);
    caja(g, x - 1, y - 3, 20, 4, L.maderaHi, null);
    rect(g, x + 4, y - 5, 10, 2, L.papel);                                                     // el discurso
    ellipse(g, x + 9, y + 9, 4, 4, C.oro); kit.micro(g, 'EC', x + 9, y + 7, L.ink, { align: 'center', registrar: false });
    line(g, x + 14, y - 3, x + 12, y - 9, C.trussHi); line(g, x + 12, y - 9, x + 9, y - 11, C.trussHi);
    caja(g, x + 7, y - 14, 4, 4, '#3a3c44', null);
  }
  function altavoces(g) {
    for (const x of [348, 368]) {
      const y = 34;
      line(g, x + 6, y + 30, x, FL, C.truss); line(g, x + 6, y + 30, x + 12, FL, C.truss); vline(g, x + 6, y + 30, FL - y - 30, C.truss);
      caja(g, x, y, 13, 30, C.negro, '#14121a');
      ellipse(g, x + 6, y + 9, 3, 3, '#3a3c44'); ellipse(g, x + 6, y + 21, 4, 4, '#3a3c44');
    }
  }
  function mesaSonido(g) {
    const x = 386, y = 74;
    sombra(g, x + 21, FL + 1, 24, 2);
    caja(g, x + 2, y + 10, 38, FL - y - 9, '#3a3c44', '#24262c');
    kit.micro(g, 'FOH', x + 21, y + 14, L.papelSh, { align: 'center', registrar: false });
    polyC(g, [[x + 3, y], [x + 39, y], [x + 42, y + 10], [x, y + 10]], '#5a5c64');
    for (let i = 0; i < 12; i++) { const fx = x + 5 + i * 3; vline(g, fx, y + 3, 6, L.ink); rect(g, fx - 1, y + 3 + ((i * 7) % 5), 3, 2, i === 5 ? C.rojo : C.cromo); }
    rect(g, x + 30, y - 6, 6, 6, '#f8e040');                                                   // el pósit «NO TOCAR. YA ESTÁ A 5 MIN»
    hline(g, x + 31, y - 4, 4, L.ink); hline(g, x + 31, y - 2, 3, L.ink);
    // el cargador de walkies: cuatro walkies con su antena
    const wx = x + 2, wy = y - 12;
    caja(g, wx, wy + 8, 24, 5, L.negro, null);
    for (let i = 0; i < 4; i++) { const bx = wx + 2 + i * 6; caja(g, bx, wy + 1, 5, 9, '#3a3c44', null); vline(g, bx + 1, wy - 4, 5, L.ink); }
  }
  function cartelSala(g) {
    const x = 384, y = 24, w = 70, h = 20;
    vline(g, x + 8, 14, y - 14, C.trussHi); vline(g, x + w - 9, 14, y - 14, C.trussHi);
    caja(g, x, y, w, h, C.techo, null);
    kit.micro(g, 'SALA', x + w / 2, y + 4, C.verdeNeon, { align: 'center' });
    kit.micro(g, 'POLIVALENTE', x + w / 2, y + 11, C.verdeNeon, { align: 'center' });
  }
  function acreditaciones(g, view) {
    const x = 432, y = 76, w = 52;
    sombra(g, x + w / 2, FL + 1, 28, 2);
    // el mantel negro hasta el suelo, con el faldón impreso «ACREDITACIÓN»
    caja(g, x, y, w, FL - y + 1, C.negro, '#14121a');
    caja(g, x + 1, y + 6, w - 2, 9, '#f2eef8', null);
    kit.texto(g, 'ACREDITACIÓN', x + 1, y + 6, w - 2, 9, { color: C.premium, id: 'mesa_acreditaciones' });
    // la lista de acreditados: desde el rider, ya no está (queda la cinta); tras el álbum, el folio nuevo de Brais
    if (view && view.flag('eventos_album_dado')) { caja(g, x + 2, y - 4, 9, 11, L.blanco, null); for (let i = 0; i < 3; i++) hline(g, x + 4, y - 2 + i * 2, 5, '#3a64b0'); }
    else if (!(view && view.flag('acto_2_iniciado'))) { caja(g, x + 2, y - 3, 8, 10, L.blanco, null); for (let i = 0; i < 3; i++) hline(g, x + 4, y - 1 + i * 2, 4, L.ink); }
    rect(g, x + 3, y - 4, 5, 1, C.cinta);
    // las cajas de lanyards (cartón) con las cintas de colores colgando
    caja(g, 438, 65, 18, 11, '#c8944c', '#8a5c2c'); caja(g, 440, 57, 14, 9, '#d8a45c', '#8a5c2c');
    const cs = ['#d05a8a', '#2aa0a0', C.oro, '#3a64b0', '#e07a2c', '#ffcc00'];
    for (let i = 0; i < 6; i++) vline(g, 439 + i * 3, 74, 3 + (i % 3), cs[i]);
    // el roll-up de Eventos, detrás: «EN 5 MIN»
    caja(g, 463, 28, 15, 47, '#f2f6ee', '#c8ccc4');
    rect(g, 465, 30, 11, 9, '#2a6a8a'); ellipse(g, 470, 47, 5, 5, '#2a6a8a'); kit.micro(g, '5', 470, 45, L.blanco, { align: 'center', registrar: false });
    kit.micro(g, 'MIN', 470, 55, '#2a6a8a', { align: 'center' });
  }
  function catering(g) {
    const x = 486, y = 76, cx = x + 12, cy = y - 1;
    sombra(g, x + 12, FL + 1, 15, 2);
    caja(g, x, y, 24, FL - y + 1, L.blanco, L.papelSh);
    // la campana plateada y el cartel doblado «21:30»
    ellipse(g, cx, cy - 5, 10, 10, L.ink); ellipse(g, cx, cy - 5, 9, 9, C.cromo); ellipse(g, cx + 2, cy - 4, 6, 7, '#9a9ca4'); rect(g, cx - 10, cy - 4, 21, 6, L.blanco);
    ellipse(g, cx, cy - 14, 2, 1, C.cromo);
    polyC(g, [[cx - 11, y + 2], [cx + 11, y + 2], [cx + 10, y - 7], [cx - 10, y - 7]], '#f4eedc');
    kit.micro(g, '21:30', cx, y - 5, C.rojo, { align: 'center' });
  }
  function marcas(g) {
    for (const [x, y] of [[40, 101], [150, 101], [186, 100], [214, 100], [240, 99], [306, 99]]) cruz(g, x, y, 2);
    // las «marcas_cinta»: una retícula de cruces y una tira con mi nombre
    for (const [x, y] of [[158, 130], [166, 133], [174, 130], [162, 136], [178, 135]]) cruz(g, x, y, 3);
    caja(g, 167, 135, 11, 4, L.blanco, null); hline(g, 169, 136, 7, L.ink);
  }
  function sillas(g, view) {
    const sinFolio = !!(view && view.flag('acto_2_iniciado'));
    for (let r = 0; r < ROWS.length; r++) {
      const { y, s } = ROWS[r];
      for (const side of [-1, 1]) for (let i = PER_SIDE - 1; i >= 0; i--) {
        if (r === CRUZ.r && side === CRUZ.side && i === CRUZ.i) continue;                     // la 112: no está
        const cx = chairX(r, side, i);
        silla(g, cx, y, s, r === 0);
        if (r === RES.r && side === RES.side && i === RES.i && !sinFolio) reservado(g, cx, y, s);
      }
    }
  }
  /** Una silla de evento vista por detrás: respaldo granate liso con su borde oscuro y dos patas. */
  function silla(g, cx, fy, s, fondo) {
    const w = Math.max(7, Math.round(10 * s)), sy = fy - Math.round(7 * s), bh = Math.round(9 * s), x = Math.round(cx - w / 2), top = sy - bh;
    vline(g, x + 1, sy, fy - sy, C.trussHi); vline(g, x + w - 2, sy, fy - sy, C.truss);
    rect(g, x, top, w, bh + 1, L.ink);
    rect(g, x + 1, top + 1, w - 2, bh - 2, fondo ? C.sillaFondo : C.silla); rect(g, x + 1, top + bh - 2, w - 2, 1, C.sillaSh);
  }
  function reservado(g, cx, fy, s) {
    const top = fy - Math.round(7 * s) - Math.round(9 * s), x = cx - 19, y = top + 2;
    caja(g, x, y, 39, 9, L.blanco, L.papelSh);
    kit.micro(g, 'RESERVADO', x + 20, y + 2, C.rojo, { align: 'center' });
    rect(g, x + 3, y - 1, 6, 2, C.cinta); rect(g, x + 30, y - 1, 6, 2, C.cinta);
  }
  function cruz112(g, view) {
    const x = CRUZ_X, y = CRUZ_Y - 2;
    for (const d of [0, 1]) { line(g, x - 6, y - 2 + d, x + 6, y + 2 + d, C.cinta); line(g, x - 6, y + 2 + d, x + 6, y - 2 + d, C.cinta); }
    kit.micro(g, '112', x + 8, y - 2, L.papel);
    if (view && view.flag('eventos_album_dado')) { caja(g, x - 4, y - 4, 9, 8, '#f0e050', null); hline(g, x - 2, y - 2, 5, L.ink); hline(g, x - 2, y, 4, L.ink); }
  }
  function fondo(g, view) {
    techo(g); pared(g); suelo(g); puerta(g); photocall(g); alfombra(g); postes(g); aro(g); flightCases(g); escenario(g);
    // los focos de la barra (los dos que parpadean se pintan en animate)
    for (const [x, d, gel] of [[88, 1, C.calido], [222, 0, C.calido], [366, -2, C.magenta], [420, 0, C.calido], [490, 0, C.calido]]) foco(g, x, 13, { dir: d, gel });
    pancarta(g, view); drawCountdown(g, '00:05:00'); gong(g); atril(g); altavoces(g); marcas(g);
    mesaSonido(g); acreditaciones(g, view); catering(g); cartelSala(g);
    sillas(g, view); cruz112(g, view);
    // Navidad: el espumillón pelado, sobre la mesa de sonido
    espumillon(g, 386, 452, 47, { sag: 2, hueco: 3 });
    placaSala(g, 2, 3, 'ecosistema', { flecha: '<' });                                        // encima del truss del photocall
  }

  // ---------------------------------------------------------------- objetos
  function pulsador(g) {
    const x = 313, top = 66, fy = 82;
    rect(g, x - 1, top - 1, 9, fy - top + 1, L.ink); rect(g, x, top, 7, fy - top, '#3a3c44');
    caja(g, x - 1, top - 1, 9, 3, C.trussHi, null);
    ellipse(g, x + 3, top - 3, 4, 3, L.ink); ellipse(g, x + 3, top - 3, 3, 2, C.rojo); px(g, x + 2, top - 4, '#ff8a7a');
    rect(g, x + 1, top + 4, 5, 3, L.papel); hline(g, x + 2, top + 5, 3, C.rojo);                // «APAGADO»
    cruz(g, x + 3, fy, 5);
  }
  function trituradora(g, view, t) {
    const { x, y, w, h } = TRIT;
    const a3 = view.flag('acto_3_iniciado'), salvado = view.flag('eventos_album_dado'), on = a3 && !salvado;
    const dx = on && ((t || 0) % 120) < 60 ? 1 : 0;
    sombra(g, x + w / 2, y + h, w / 2 + 3, 2);
    caja(g, x + dx, y + 3, w, h - 3, '#9a9ca4', '#6a6c74');
    caja(g, x - 1 + dx, y, w + 2, 5, L.negro, null); hline(g, x + 2 + dx, y + 2, w - 4, '#000000');
    rect(g, x + 2 + dx, y + h - 7, w - 4, 4, '#f0e050'); kit.micro(g, 'OB', x + w / 2 + dx, y + h - 7, L.ink, { align: 'center' });
    rect(g, x + w - 3 + dx, y + 1, 2, 2, on ? '#7cf08a' : C.rojoSh);
    if (salvado) cruz(g, x + w / 2, y + h, 8);
  }
  function album(g, x, y) {
    sombra(g, x + 11, y + 11, 12, 1);
    caja(g, x, y, 23, 11, '#7a1c2c', '#4a0e18');
    rect(g, x + 1, y, 22, 2, L.papel);
    caja(g, x + 16, y - 3, 6, 5, '#5a90d8', null);                                             // una foto que asoma
    rect(g, x + 2, y + 3, 19, 6, L.blanco);
    kit.micro(g, 'FOTOS', x + 3, y + 3, '#7a1c2c');
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    pulsador_rojo: { ...Lo.pulsador_rojo, draw: (g) => pulsador(g) },
    trituradora: { ...Lo.trituradora, draw: (g, v, t) => trituradora(g, v, t) },
    album_trituradora: { ...Lo.album_trituradora, draw: (g, v, t) => album(g, TRIT.x - 4, TRIT.y - 11 + (((t || 0) % 160) < 80 ? 0 : 1)) },
    album_eventos_hotspot: { ...Lo.album_eventos_hotspot, draw: (g) => album(g, 461, 64) },
  };
  return {
    ...art,
    layout,
    draw(g, view) { fondo(g, view); },
    animate(g, view, t) {
      // el foco tres del photocall parpadea «de ambiente»; el del atril se muere y resucita (frío)
      const on3 = (Math.sin(t / 97) + Math.sin(t / 31 + 1.3)) > -1.45;
      foco(g, 122, 13, { dir: -1, on: on3 });
      const k = (t % 5200) / 5200;
      const on2 = k < 0.62 || (k > 0.66 && k < 0.7) || (k > 0.74 && k < 0.76) || k > 0.86;
      foco(g, 331, 13, { on: on2, gel: C.hielo });
      // la cuenta atrás: los dos puntos parpadean; los números, no
      if ((t % 1000) < 500) { g.fillStyle = '#2a0c0c'; for (const [xx, yy] of [[265, 24], [265, 28], [282, 24], [282, 28]]) g.fillRect(xx, yy, 1, 1); }
      // los vúmetros de la mesa y los pilotos del cargador de walkies
      for (let i = 0; i < 4; i++) {
        const lv = Math.floor((Math.sin(t / 120 + i * 1.7) + 1) * 2);
        for (let j = 0; j < 4; j++) { g.fillStyle = j <= lv ? (j > 2 ? C.rojo : j > 1 ? C.oro : '#7cf08a') : L.ink; g.fillRect(419 + i, 79 - j, 1, 1); }
      }
      for (let i = 0; i < 4; i++) { g.fillStyle = ((t / 400 + i) | 0) % 3 ? '#7cf08a' : C.rojo; g.fillRect(391 + i * 6, 67, 1, 1); }
    },
  };
}
