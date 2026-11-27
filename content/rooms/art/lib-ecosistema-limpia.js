// ARTE de Marketing y Comercial (`ecosistema`, planta 2, 432 px). Misma
// geometría, mismos hotspots, walkboxes, entradas, estados y posiciones que ecosistema.art.js: solo cambia CÓMO se pinta.
//   · una pared lisa por zona (lila de Marketing, ciruela de la puerta de Eventos, melocotón de Comercial, oliva del
//     pasillo de Administración) con el filete de su departamento, y la moqueta de cada zona en un plano con su canto;
//     el único patrón, la junta grande del linóleo del pasillo. Acentos: el fucsia y el naranja de los anuncios;
//   · cada cosa que un «Mirar» o un diálogo nombra sigue ahí: la escalera, el ascensor y sus pufs (con el vinilo
//     «UBÍCATE»), el embudo «VEN · MIRA · COMP · ?», la pizarra SINERGIA con su velero, la mesa vacía de Tadeo con su
//     portátil (abierto, con el globo «RV», o cerrado), el aro de luz de Borja con su móvil y el piloto DIRECTO, la puerta
//     de Eventos (ojos de buey, la rendija de luz, el piloto «5 MIN»), el roll-up (desplegado o enrollado), el termómetro
//     «Q3» al 97 % con su cordel (y el rotulador, en el Acto I), el lema enmarcado ENTERO, la mesa de Maripaz con el
//     monitor de Comercial, la impresora de la tercera, la piel de plátano con su «7» y el pasillo con la ventanilla al
//     fondo; la Navidad: el espumillón rojo de Marketing y el roscón de Maripaz, con la pegatina del logo;
//   · fuera el atrezo mudo: la guirnalda Memphis, las formas Memphis de la pared, el neón «MARKETING» (el rótulo de zona
//     ya lo dice), las motas de la moqueta, los halos de las luces y la viñeta.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, techo, suelo, nucleo, espumillon, rosconCaja, placaSala, rotuloZona, umbral } from './lib-limpio.js';

const C = {
  techo: '#2a2832',
  lila: '#8e6eac', lilaSh: '#7a5c98', lilaSuelo: '#4a3a5c', lilaSueloSh: '#3e3050',
  ciruela: '#432a52', ciruelaSh: '#36203f', hoja: '#5a3a6e', hojaSh: '#432a52', granate: '#5a2030', granateSh: '#4a1a28',
  melo: '#c68e70', meloSh: '#b07a5e', meloSuelo: '#4a3646', meloSueloSh: '#3e2c3a',
  oliva: '#5e6452', olivaSh: '#4c5244', olivaOsc: '#34382e', admSuelo: '#4c4e44', admJunta: '#3a3c34',
  papel: '#f3ead0', papelSh: '#cdbf9a', blanco: '#fbf8ee', blancoSh: '#d4d0c0', texto: '#6a6458',
  metal: '#9a9ca4', metalSh: '#6a6c74', metalHi: '#c8cad2',
  naranja: '#ff7a52', naranjaSh: '#c03a28', rosa: '#ff5aa8', fucsia: '#e04a9a', teal: '#2fa6a0', oro: '#e2b444', oroSh: '#a37e1e',
  rojo: '#d83c2a', azul: '#2a5aa8', azulHi: '#8ec4ff', noche: '#1c2a58', coral: '#e8805a',
};
const mc = (g, t, cx, y, c, o = {}) => kit.micro(g, t, cx, y, c, { align: 'center', ...o });

export function ecosistemaLimpia(art, G) {
  const { W, FL, PX, PUERTA_EV, LEMA } = G;
  const XP = 352 + PX;                                   // donde empieza el pasillo (en coordenadas de la sala)

  // ---------------------------------------------------------------- fondo
  function paredes(g) {
    for (const [x0, x1, c, sh, d] of [[96, 190, C.lila, C.lilaSh, 'marketing'], [190, 242, C.ciruela, C.ciruelaSh, 'eventos'], [242, XP, C.melo, C.meloSh, 'comercial'], [XP, W, C.oliva, C.olivaSh, 'administracion']]) {
      rect(g, x0, 15, x1 - x0, FL - 15, c); rect(g, x0, 15, x1 - x0, 3, sh);
      if (d !== 'administracion') rect(g, x0, 66, x1 - x0, 2, kit.DEPTO[d].c);            // el filete del departamento
      rect(g, x0, FL - 4, x1 - x0, 4, sh); hline(g, x0, FL - 4, x1 - x0, L.ink); hline(g, x0, FL, x1 - x0, L.ink);
    }
  }
  function suelos(g) {
    for (const [x0, x1, c, sh] of [[0, 96, '#525866', '#464c58'], [96, 190, C.lilaSuelo, C.lilaSueloSh], [190, 242, C.granate, C.granateSh], [242, XP, C.meloSuelo, C.meloSueloSh], [XP, W, C.admSuelo, C.admJunta]]) {
      rect(g, x0, FL + 1, x1 - x0, 144 - FL - 1, c); rect(g, x0, FL + 1, x1 - x0, 3, sh);
      if (x0) vline(g, x0, FL + 1, 144 - FL, L.ink);                                         // el canto de goma entre zonas
    }
    // el único patrón: las losetas grandes de moqueta de la planta (juntas en perspectiva, un tono más oscuro) y el linóleo
    for (const [x0, x1, c, sh, j] of [[96, 190, C.lilaSuelo, C.lilaSueloSh, '#40324f'], [242, XP, C.meloSuelo, C.meloSueloSh, '#40303c']]) {
      suelo(g, x0, x1 - x0, { FL, c, sh, junta: j, paso: 44, vpx: 216, vpy: 20, filas: [118] });
      vline(g, x0, FL + 1, 144 - FL, L.ink); vline(g, x1, FL + 1, 144 - FL, L.ink);
    }
    for (const fy of [108, 124]) hline(g, XP, fy, W - XP, C.admJunta);
  }
  function pilastras(g) {
    for (const x of [94, 188, 240, XP - 2]) { rect(g, x - 1, 15, 7, FL - 15, L.ink); rect(g, x, 15, 5, FL - 15, '#a8aab4'); rect(g, x + 3, 15, 2, FL - 15, '#7a7c86'); }
  }
  function embudo(g) {
    // el embudo de conversión de Marketing, en vinilo: «VEN · MIRA · COMP · ?»
    const x = 102, y = 34, w = 32, h = 38;
    caja(g, x, y, w, h, '#f6f2fc', '#d8d0e4', { sd: 2 });
    const bands = [[C.fucsia, 28], [C.teal, 21], [C.oro, 14], ['#9a5ad0', 7]];
    bands.forEach(([c, bw], i) => {
      const by = y + 3 + i * 8, nx = bands[i + 1] ? bands[i + 1][1] : 3;
      poly(g, [[x + (w - bw) / 2, by], [x + (w + bw) / 2, by], [x + (w + nx) / 2, by + 7], [x + (w - nx) / 2, by + 7]], c);
    });
    mc(g, 'VEN', x + w / 2, y + 4, '#ffffff'); mc(g, 'MIRA', x + w / 2, y + 12, '#ffffff');
    mc(g, 'COMP', x + w / 2, y + 20, L.ink); mc(g, '?', x + w / 2, y + 28, '#ffffff');
    rect(g, x + 15, y + 35, 3, 2, C.fucsia);
  }
  function pizarra(g) {
    // la pizarra SINERGIA (con su velero) sobre la mesa vacía de Tadeo
    const x = 142, y = 32, w = 42, h = 26;
    caja(g, x - 1, y - 1, w + 2, h + 2, C.blanco, C.blancoSh, { ink: '#4a4c56' });
    const cs = [C.rojo, C.azul, '#2c9a4c'];
    let cx = x + 2;
    for (let i = 0; i < 'SINERGIA'.length; i++) { kit.micro(g, 'SINERGIA'[i], cx, y + 3, cs[i % 3], { registrar: false }); cx += 5; }
    kit.registro.add('texto', x, y, w, h, 'SINERGIA');
    poly(g, [[x + 21, y + 11], [x + 21, y + 21], [x + 13, y + 21]], '#c8d0e0'); vline(g, x + 21, y + 11, 11, '#8a96ac');   // el velero
    poly(g, [[x + 23, y + 14], [x + 23, y + 21], [x + 29, y + 21]], '#d4dcea');
    hline(g, x + 10, y + 23, 22, '#8a96ac');
    line(g, x + 3, y + 13, x + 8, y + 16, C.azul); line(g, x + 8, y + 16, x + 3, y + 19, C.azul);
    rect(g, x, y + h, w, 2, L.ink); rect(g, x + 4, y + h - 1, 4, 2, C.rojo); rect(g, x + 10, y + h - 1, 4, 2, C.azul);
  }
  function mesaTadeo(g) {
    // la mesa VACÍA de Tadeo (se fue a las seis): taza, su placa «TADEO» y la silla arrimada
    const x = 140, y = 76, w = 48;
    sombra(g, x + w / 2, FL + 1, 26, 2);
    for (const lx of [x + 2, x + w - 5]) rect(g, lx, y + 7, 3, FL - y - 7, L.ink);
    polyC(g, [[x + 2, y], [x + w - 2, y], [x + w, y + 5], [x, y + 5]], C.blanco);
    rect(g, x - 1, y + 5, w + 2, 4, L.ink); rect(g, x, y + 5, w, 2, C.blancoSh);
    caja(g, x + 3, y + 4, 23, 7, '#24222a', null); mc(g, 'TADEO', x + 15, y + 5, C.oro);
    caja(g, x + 30, y + 6, 13, 9, '#3a3650', null); rect(g, x + 35, y + 15, 2, 3, L.ink); hline(g, x + 31, FL - 1, 11, L.ink);   // la silla, vacía
    caja(g, x + 38, y - 5, 5, 6, C.azul, null); px(g, x + 43, y - 3, L.ink);                    // la taza
  }
  function puertaEventos(g) {
    // la puerta de EVENTOS: doble hoja ciruela con ojos de buey, barras antipánico, la rendija de luz, el piloto «5 MIN»
    const { x, y, w, h } = PUERTA_EV, hw = w >> 1;
    rect(g, x - 4, y - 4, w + 8, h + 4, L.ink); rect(g, x - 3, y - 3, w + 6, h + 3, '#8a8c96'); rect(g, x + w + 1, y - 3, 2, h + 3, '#6a6c76');
    for (const [dx, dw] of [[0, hw], [hw, w - hw]]) {
      caja(g, x + dx, y, dw, h, C.hoja, C.hojaSh);
      const ox = x + dx + (dw >> 1), oy = y + 13;
      ellipse(g, ox, oy, 6, 6, L.ink); ellipse(g, ox, oy, 5, 5, '#a8aab4'); ellipse(g, ox, oy, 4, 4, '#c86aa8'); px(g, ox - 2, oy - 2, '#ffffff');
      rect(g, x + dx + 3, y + 26, dw - 6, 3, L.ink); hline(g, x + dx + 4, y + 27, dw - 8, C.metalHi);
    }
    vline(g, x + hw, y + 2, h - 4, '#ffd890');                                                   // la rendija de luz
    const my = y - 10;
    caja(g, x - 2, my, w + 4, 8, '#14121a', null); mc(g, '5 MIN', x + hw, my + 2, '#a8f07a');
    const pw = kit.placaSalaW('eventos', { sinSub: true });
    vline(g, x + hw - (pw >> 1) + 4, 0, 2, C.metalSh); vline(g, x + hw + (pw >> 1) - 5, 0, 2, C.metalSh);
    placaSala(g, x + hw - (pw >> 1), 2, 'eventos', { sinSub: true });
    umbral(g, x - 3, FL + 1, w + 6, 6, kit.DEPTO.eventos.c);
  }
  function termometro(g) {
    // el termómetro de ventas de Maripaz, en un papelógrafo: «Q3», al 97 %
    const x = 268, y = 32, w = 20, h = 48;
    line(g, x + 3, y + h, x, FL, L.ink, 2); line(g, x + w - 3, y + h, x + w, FL, L.ink, 2); line(g, x + w / 2, y + h, x + w / 2 + 3, FL, L.madera, 2);
    caja(g, x, y, w, h, C.blanco, C.blancoSh);
    caja(g, x - 1, y - 2, w + 2, 3, L.madera, null);
    kit.micro(g, 'Q3', x + 2, y + 3, C.naranjaSh); kit.micro(g, '97', x + w - 2, y + 3, C.naranjaSh, { align: 'right' });
    const tx = x + 6, ty = y + 10, th = 30, fill = Math.round(th * 0.97);
    caja(g, tx - 1, ty - 1, 7, th + 2, C.blanco, null);
    rect(g, tx + 1, ty + th - fill, 3, fill, C.rojo);
    ellipse(g, tx + 2, ty + th + 3, 4, 3, L.ink); ellipse(g, tx + 2, ty + th + 3, 3, 2, C.rojo);
    for (let i = 0; i <= 3; i++) hline(g, tx + 7, ty + i * 9, 2, L.ink);
  }
  function lema(g) {
    // el lema enmarcado de Comercial, ENTERO en 4 líneas
    const x = 292, y = 20, w = 58, h = 29;
    caja(g, x - 3, y - 3, w + 6, h + 6, C.oro, C.oroSh);
    rect(g, x, y, w, h, C.noche);
    kit.texto(g, LEMA, x, y, w, h, { color: '#ffd860', id: 'lema_enmarcado' });
  }
  function mesaMaripaz(g) {
    // la mesa de Maripaz (Comercial): frente naranja, cajones y el teléfono (el monitor es su propio objeto)
    const x = 290, y = 78, w = 34;
    sombra(g, x + w / 2, FL + 1, 20, 2);
    polyC(g, [[x + 2, y], [x + w - 2, y], [x + w, y + 5], [x, y + 5]], C.blanco);
    caja(g, x - 1, y + 4, w + 2, FL - y - 4, C.coral, '#b8583a');
    caja(g, x + 4, y + 8, w - 8, 6, '#b8583a', null);
    for (let i = 0; i < 5; i++) rect(g, x + 6 + i * 5, y + 9, 3, 4, i % 2 ? C.oro : C.papel);
    caja(g, x + 25, y - 6, 10, 6, '#3a3a44', null);                                              // el teléfono
    rect(g, x + 1, y - 2, 9, 2, C.naranjaSh);
  }
  function pasillo(g) {
    // la boca del pasillo a Administración, en perspectiva: linóleo oliva y la ventanilla al fondo, que «brilla como un faro»
    const x0 = 354 + PX, x1 = 398 + PX, top = 20, fx0 = 368 + PX, fx1 = 388 + PX, ftop = 40, fbot = 78;
    rect(g, x0 - 4, top - 4, x1 - x0 + 8, FL - top + 4, L.ink); rect(g, x0 - 3, top - 3, x1 - x0 + 6, FL - top + 3, '#8a8c96');
    poly(g, [[x0, top], [x1, top], [fx1, ftop], [fx0, ftop]], C.olivaOsc);
    poly(g, [[x0, top], [fx0, ftop], [fx0, fbot], [x0, FL]], C.olivaSh);
    poly(g, [[x1, top], [fx1, ftop], [fx1, fbot], [x1, FL]], C.oliva);
    poly(g, [[x0, FL], [fx0, fbot], [fx1, fbot], [x1, FL]], C.admSuelo);
    for (const t of [0.35, 0.7]) line(g, Math.round(x0 + (fx0 - x0) * t), Math.round(FL + (fbot - FL) * t), Math.round(x1 + (fx1 - x1) * t), Math.round(FL + (fbot - FL) * t), C.admJunta);
    for (const t of [0.25, 0.6]) { const yy = Math.round(top + (ftop - top) * t), xa = Math.round(x0 + (fx0 - x0) * t) + 8, xb = Math.round(x1 + (fx1 - x1) * t) - 8; hline(g, xa, yy + 1, xb - xa, '#e8ffe0'); }
    rect(g, fx0, ftop, fx1 - fx0, fbot - ftop, '#5c704e');
    caja(g, fx0 + 3, ftop + 9, 14, 14, '#d8f0b0', null); rect(g, fx0 + 3, ftop + 23, 14, 3, L.madera);
    rect(g, fx0 + 7, ftop + 2, 6, 5, kit.DEPTO.administracion.c);
    const pw = kit.placaSalaW('administracion', { flecha: '>' });
    vline(g, W - 30, 0, 2, C.metalSh); vline(g, W - pw + 10, 0, 2, C.metalSh);
    placaSala(g, W - 2 - pw, 2, 'administracion', { flecha: '>' });
    umbral(g, x0 + 2, FL + 1, x1 - x0 - 4, 6, kit.DEPTO.administracion.c);
  }
  function pufs(g) {
    // los pufs delante del ascensor (sin tapar la botonera) y el vinilo del suelo: «UBÍCATE»
    sombra(g, 70, 103, 20, 3);
    for (const [cx, cy, rx, ry, c, hi] of [[60, 98, 9, 7, C.teal, '#6ad0c8'], [74, 99, 10, 8, C.coral, '#ffb090'], [85, 100, 6, 5, C.oro, '#f4d878']]) {
      ellipse(g, cx, cy - 1, rx + 1, ry + 1, L.ink); ellipse(g, cx, cy - 1, rx, ry, c); ellipse(g, cx - 2, cy - ry + 2, Math.max(1, rx >> 1), 1, hi);
    }
    kit.micro(g, 'UBÍCATE', 70, 108, C.rosa, { align: 'center', registrar: false });
  }
  function fondo(g) {
    techo(g, 0, W, { h: 12, c: C.techo, moldura: '#4a4652', tubos: [110, 174, 262, 318] });
    paredes(g); suelos(g);
    nucleo(g, 'ecosistema', FL, { pared: '#4a4c5a', sinSuelo: true });
    pilastras(g);
    rotuloZona(g, 143, 2, 'marketing', { colgado: 2 });
    rotuloZona(g, 290, 2, 'comercial', { colgado: 2 });
    embudo(g); pizarra(g); mesaTadeo(g); puertaEventos(g); termometro(g); lema(g); mesaMaripaz(g); pasillo(g); pufs(g);
    // Navidad ([N1] [N2]): el espumillón rojo de Marketing y el roscón de Maripaz, con la pegatina del logo
    espumillon(g, 102, 186, 22, { sag: 4, c: '#e0403a', sh: '#9a2020' });
    rosconCaja(g, 318, 71, { w: 13, h: 5, logo: C.naranja });
  }

  // ---------------------------------------------------------------- objetos
  function platano(g) {
    const x = 378, y = 101;
    sombra(g, x + 8, y + 7, 9, 2);
    polyC(g, [[x, y + 4], [x + 8, y], [x + 16, y + 4], [x + 9, y + 8], [x + 4, y + 8]], '#ffd21e');
    line(g, x, y + 3, x - 3, y + 6, L.ink); line(g, x + 16, y + 3, x + 18, y + 7, L.ink);
    hline(g, x + 4, y + 3, 6, '#fff07a'); px(g, x + 8, y, L.madera);
    caja(g, x + 11, y - 2, 6, 6, C.blanco, null); kit.micro(g, '7', x + 12, y - 1, C.rojo, { registrar: false });
  }
  function aro(g, view, t) {
    // el aro de luz de Borja (Borja ya no está): trípode con ruedas, el anillo encendido, el móvil y el piloto DIRECTO
    const cx = 119, cy = 76, on = Math.floor((t || 0) / 520) % 2 === 0;
    sombra(g, cx, 110, 12, 2);
    rect(g, cx - 1, cy + 9, 3, 20, L.ink); vline(g, cx, cy + 9, 20, C.metal);
    line(g, cx, cy + 27, cx - 9, 108, L.ink, 2); line(g, cx + 1, cy + 27, cx + 10, 108, L.ink, 2); line(g, cx, cy + 27, cx + 1, 109, L.ink, 2);
    for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx, dy * 1.05);
      if (d >= 5.6 && d <= 10.4) px(g, cx + dx, cy + dy, d < 6.6 || d > 9.4 ? L.ink : '#fff4c0');
    }
    hline(g, cx - 1, cy + 7, 3, C.metal);
    rect(g, cx - 2, cy - 4, 5, 9, L.ink); rect(g, cx - 1, cy - 3, 3, 7, on ? '#4fd8e8' : '#2a9ab0');
    const py = cy - 16;
    caja(g, cx - 16, py, 33, 8, on ? '#d82020' : '#6a1414', null);
    mc(g, 'DIRECTO', cx + 1, py + 2, on ? '#ffffff' : '#d0a0a0', { registrar: false });
    void view;
  }
  function pantallaComercial(g, view, t) {
    // el monitor de Comercial: la portada con cuatro anuncios, el vídeo con su ▶ y la noticia (una raya gris)
    const x = 293, y = 58, w = 23, h = 15;
    const video = String(view.objState ? view.objState('pantalla_comercial') : view.state) === 'video';
    rect(g, x + 9, y + h + 1, 5, 4, L.ink); rect(g, x + 6, y + h + 4, 11, 2, L.ink);
    caja(g, x - 2, y - 2, w + 4, h + 4, '#24222a', null);
    rect(g, x, y, w, h, '#f4efe0');
    rect(g, x + 1, y + 1, 7, 4, '#3a7ac8'); rect(g, x + 15, y + 1, 7, 4, '#2c9a4c');
    rect(g, x + 1, y + 10, 7, 4, '#c83a8a'); rect(g, x + 15, y + 10, 7, 4, '#ffcc33');
    rect(g, x + 9, y + 1, 5, 7, video ? (Math.floor((t || 0) / 140) % 2 ? '#2a3c78' : '#5a7ad8') : C.noche);
    if (!video) { px(g, x + 11, y + 3, '#ffffff'); px(g, x + 11, y + 4, '#ffffff'); px(g, x + 12, y + 4, '#ffffff'); px(g, x + 11, y + 5, '#ffffff'); }
    else { px(g, x + 10, y + 3, '#ffffff'); px(g, x + 12, y + 5, '#ffffff'); }
    hline(g, x + 9, y + 10, 5, '#a8a49a');
    rect(g, x + w - 2, y + 8, 5, 5, '#ffe14a'); hline(g, x + w - 1, y + 10, 3, L.ink);             // el pósit «Se ve demasiado»
  }
  function portatil(g, view, t) {
    const x = 148, y = 60;
    if (view.flag('ecosistema_portatil_cerrado')) {
      // cerrado: tapa plateada sin luz y la pegatina «¡VAMOS!» (por fin, en silencio)
      polyC(g, [[x + 1, y + 13], [x + 27, y + 13], [x + 25, y + 18], [x + 3, y + 18]], C.metal);
      caja(g, x + 2, y + 10, 24, 4, C.metalHi, null); rect(g, x + 11, y + 11, 6, 2, C.coral);
      return;
    }
    const f = ((t || 0) % 900) < 450;
    caja(g, x + 2, y + 3, 24, 14, '#4a4c56', null); rect(g, x + 4, y + 5, 20, 10, f ? '#cfe4ff' : '#a8c8f0');
    for (let i = 0; i < 4; i++) { const yy = y + 6 + i * 2; rect(g, x + 5, yy, 2, 1, i % 2 ? C.rojo : C.oro); hline(g, x + 8, yy, 6 + ((i * 5) % 7), C.azul); }
    polyC(g, [[x, y + 16], [x + 28, y + 16], [x + 26, y + 20], [x + 2, y + 20]], C.metal);
    // el globo de «RV:» que no para
    const by = f ? y - 2 : y;
    caja(g, x + 16, by, 12, 7, f ? C.blanco : C.rojo, null); px(g, x + 19, by + 7, L.ink); px(g, x + 19, by + 8, L.ink);
    kit.micro(g, 'RV', x + 18, by + 1, f ? C.rojo : C.blanco, { registrar: false });
  }
  function impresora(g, view, t) {
    // la impresora de la tercera, ENTERA, dentro del pasillo: piloto rojo de atasco; con el portátil cerrado, reenvía ella
    const x = 356 + PX, y = 58;
    sombra(g, x + 9, FL + 1, 12, 2);
    caja(g, x, y + 10, 19, 27, C.papel, C.papelSh, { sd: 2 });
    caja(g, x - 1, y + 6, 21, 6, C.papelSh, null);
    caja(g, x + 2, y + 1, 15, 6, C.blanco, null);
    caja(g, x + 2, y + 13, 15, 7, '#24222a', null);
    const on = ((t || 0) % 1200) < 700;
    rect(g, x + 3, y + 14, 13, 5, on ? C.rojo : '#6a1414'); kit.micro(g, '2', x + 8, y + 14, '#ffffff', { registrar: false });
    for (const by of [y + 22, y + 28]) { caja(g, x + 2, by, 15, 5, C.metalHi, C.metal); rect(g, x + 7, by + 2, 4, 1, L.ink); }
    polyC(g, [[x + 3, y + 19], [x + 15, y + 19], [x + 14, y + 23], [x + 9, y + 21], [x + 2, y + 23]], C.blanco);   // el folio atascado
    if (view.flag('ecosistema_portatil_cerrado')) {
      const k = Math.floor((t || 0) / 300) % 3;
      for (let i = 0; i <= k; i++) { caja(g, x + 4, y - 3 - i * 2, 11, 3, C.blanco, null); }
      polyC(g, [[x + 18, FL - 1], [x + 26, FL - 3], [x + 28, FL + 1], [x + 20, FL + 2]], C.blanco);
    }
  }
  function rollup(g, enrollado) {
    // el roll-up de Comercial: desplegado («SU ANUNCIO AQUÍ», con el 247) o ENROLLADO (la lona recogida en su base)
    const x = 246, y = 34, w = 16, h = 58;
    sombra(g, x + 8, FL + 1, 11, 2);
    caja(g, x - 2, y + h, w + 4, 4, C.metal, C.metalSh);
    if (enrollado) {
      rect(g, x + 7, y + 3, 3, h - 3, L.ink); vline(g, x + 8, y + 4, h - 5, C.metalHi);
      caja(g, x - 1, y + h - 5, w + 2, 5, C.naranja, C.naranjaSh);
      return;
    }
    rect(g, x + 7, y - 2, 2, 2, L.ink);
    caja(g, x, y, w, h, '#fff4ec', '#e8d4c4');
    rect(g, x + 1, y + 1, w - 2, 9, C.naranja); mc(g, 'SU', x + 8, y + 3, '#ffffff');
    mc(g, 'ANUN', x + 8, y + 13, C.naranjaSh); mc(g, 'CIO', x + 8, y + 19, C.naranjaSh); mc(g, 'AQUÍ', x + 8, y + 26, C.naranjaSh);
    ellipse(g, x + 8, y + 38, 4, 4, C.oro); ellipse(g, x + 8, y + 38, 2, 2, C.naranja);
    rect(g, x + 1, y + 46, w - 2, 9, C.naranja); mc(g, '247', x + 8, y + 48, '#ffffff');
  }
  function rotulador(g) {
    // el rotulador rojo de Comercial, colgado de un cordel pinchado en el papelógrafo (3×9)
    const x = 284;
    px(g, x, 63, C.metalHi); px(g, x + 1, 63, C.metalSh);
    vline(g, x, 64, 6, L.madera);
    rect(g, x - 2, 69, 5, 11, L.ink); rect(g, x - 1, 70, 3, 2, '#3a3a44'); rect(g, x - 1, 72, 3, 7, C.rojo); hline(g, x - 1, 75, 3, '#fff4e0');
  }
  function cordelVacio(g, view) {
    if (!(view.flag('acto_2_iniciado') || view.flag('ecosistema_rotulador_dado') || (view.has && view.has('rotulador_rojo')))) return;
    const x = 284;
    px(g, x, 63, C.metalHi); px(g, x + 1, 63, C.metalSh);
    vline(g, x, 64, 7, L.madera); px(g, x - 1, 71, L.madera); px(g, x + 1, 71, L.madera);
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    portatil_tadeo: { ...Lo.portatil_tadeo, draw: portatil },
    rollup_comercial: { ...Lo.rollup_comercial, sprites: { desplegado: (g) => rollup(g, false), enrollado: (g) => rollup(g, true), default: (g) => rollup(g, false) } },
    termometro_ventas: { ...Lo.termometro_ventas, draw: cordelVacio },
    rotulador_cordel: { ...Lo.rotulador_cordel, draw: (g) => rotulador(g) },
    piel_platano: { ...Lo.piel_platano, draw: (g) => platano(g) },
    impresora_tercera: { ...Lo.impresora_tercera, draw: impresora },
    aro_borja: { ...Lo.aro_borja, draw: aro },
    pantalla_comercial: { ...Lo.pantalla_comercial, draw: pantallaComercial },
  };
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    animate(g, view, t) {
      // los ojos de buey: los focos de Eventos laten detrás del cristal; el «5 MIN», un parpadeo de nada, cada mucho
      const k = (Math.sin(t / 260) + Math.sin(t / 97)) > 0.6;
      if (k) for (const ox of [PUERTA_EV.x + 8, PUERTA_EV.x + 25]) { rect(g, ox - 1, PUERTA_EV.y + 12, 3, 2, '#fff0c0'); }
      if ((t % 4000) < 120) rect(g, PUERTA_EV.x + 4, PUERTA_EV.y - 9, PUERTA_EV.w - 8, 6, '#14121a');
    },
  };
}
