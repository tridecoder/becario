// ARTE de Sistemas (`cpd`, planta −1). Misma geometría, mismos hotspots,
// walkboxes, entradas, estados y posiciones que cpd.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: pared AZUL ACERO de sótano, armarios casi negros (con contorno y sus LED de colores, que parpadean),
//     falso suelo técnico gris azulado con la junta grande de sus baldosas (el único patrón) y moqueta gris en el puesto
//     de Eutimio. Acentos: el rojo del contador (y de la máquina de bocadillos), el verde del nido del 27 y el papel;
//   · cada cosa que un «Mirar» o un diálogo nombra sigue ahí: el ascensor y la persiana de evacuación, la máquina de
//     bocadillos con la fila del atún vacía, el regletero con la R-3 y el pósit de Eutimio (y su cable al techo), los
//     armarios, las catorce cajas de roscón, el 27 en sus cuatro estados (el nido de Brais: matricial, monitor verde,
//     manta, tápers de atún, catorce habas, «Gracias, Tadeo» y la silla plegable 112 con su cruz de cinta), el papel
//     continuo en sus cuatro estados, la rejilla, el carro de consola, el ventilador con su cuña, el libro de visitas,
//     el contador de tickets, el registro de tickets y la caja de ratones; y el espumillón sobre el puesto de Eutimio;
//   · fuera el atrezo mudo: la cortina de tiras, la maraña de latiguillos del techo, el «NO COMER», la etiqueta «DYP?»,
//     el cuadro de llaves, la planilla de guardias, el cable del suelo, la bobina del primer plano, los halos de luz, la
//     respiración azul del suelo, el parpadeo del fluorescente y la viñeta.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import { drawText } from '../../../engine/font.js';
import { getFrame } from '../../../engine/sprites.js';
import * as kit from '../../lib/kit.js';
import ACTORS from '../../actors.js';
import { L, caja, polyC, sombra, techo, nucleo, espumillon, placaSala, rotuloZona, sevenSeg } from './lib-limpio.js';

const C = {
  techo: '#14161e', bandeja: '#3a3e4a',
  pared: '#34466a', paredSh: '#2a3a5a', filete: kit.DEPTO.sistemas.c,
  suelo: '#4a5468', sueloSh: '#3a4356', junta: '#323a4a', moqueta: '#3a3e4e', moquetaSh: '#30333f',
  rack: '#262a36', rackHi: '#3a3f4e', placa: '#4a5064', placaHi: '#5e6478', ranura: '#161820',
  metal: '#9a9ca4', metalSh: '#6a6c74', metalHi: '#c8cad2',
  papel: '#f3ead0', papelSh: '#cdbf9a', texto: '#6a6458',
  rojo: '#cc2c20', rojoSh: '#8a1a14', verde: '#5cff5c', verdeSh: '#1a5a2a', crt: '#7cf08a', crtFondo: '#0e2a14',
  madera: '#8c5631', maderaSh: '#623a1f', maderaHi: '#a86c3e', posit: '#f8e040', positSh: '#c8b030',
  granate: '#8a2430', granateSh: '#5e1820', cinta: '#c8c8c0', manta: '#a83a3a', mantaSh: '#7a2626',
  atun: '#8ad6c8', atunSh: '#3a8a80', mampara: '#6a7088', mamparaSh: '#565c74',
};
const mc = (g, t, cx, y, c, o = {}) => kit.micro(g, t, cx, y, c, { align: 'center', ...o });

/** La silla 112 de Eventos (plegable, granate, con su cruz de cinta). (x, fy) = esquina izquierda de las patas. */
function sillaPlegable(g, x, fy, k = 1) {
  // la silla 112 de Eventos: plegable, granate, con su cruz de cinta gris pegada a las patas
  const S = (n) => Math.round(n * k), seat = fy - S(10), top = fy - S(24);
  line(g, x + S(1), seat, x + S(9), fy, C.metal, Math.max(1, S(1))); line(g, x + S(9), seat, x + S(1), fy, C.metalSh, Math.max(1, S(1)));
  rect(g, x + S(2), fy - S(4), S(7), Math.max(1, S(2)), C.cinta); rect(g, x + S(4), fy - S(6), Math.max(1, S(2)), S(6), C.cinta);
  rect(g, x + 1, top, Math.max(1, S(1)), seat - top, C.metal); rect(g, x + S(9), top, Math.max(1, S(1)), seat - top, C.metalSh);
  caja(g, x, seat - 1, S(11), Math.max(3, S(3)), C.granate, C.granateSh);
  caja(g, x + 1, top, S(9), S(7), C.granate, C.granateSh);
  if (k >= 2) mc(g, '112', x + 1 + S(4.5), top + S(2), C.papel);
}

export function cpdLimpia(art, G) {
  const { W, FL, CABS, C27, CNT, MESA, REG, MAQUINA, CAJAS, REGLETERO } = G;
  const CAB_Y = 28, CAB_H = 66;

  // las LED de los armarios: posiciones fijas (animate las hace parpadear)
  const LEDS = [];
  for (const c of CABS) {
    if (c.n === 27) continue;
    for (let k = 0; k < 6; k++) { const uy = CAB_Y + 13 + k * 8, ux = c.x + 2, uw = c.w - 4; LEDS.push([ux + uw - 3, uy + 2, (c.n + k) % 4, c.n * 31 + k * 7], [ux + uw - 6, uy + 2, (c.n * 3 + k) % 4, c.n * 17 + k * 13]); }
  }

  // ---------------------------------------------------------------- fondo
  function rack(g, c) {
    const { x, w, n } = c, y = CAB_Y, h = CAB_H;
    sombra(g, x + w / 2, y + h + 1, w / 2 + 2, 2);
    caja(g, x, y - 2, w, h + 2, C.rack, null); hline(g, x + 1, y - 1, w - 2, C.rackHi);
    caja(g, x + (w >> 1) - 7, y + 2, 14, 8, C.papel, null); mc(g, String(n), x + (w >> 1), y + 4, L.ink);
    for (let k = 0; k < 6; k++) {
      const uy = y + 13 + k * 8, ux = x + 2, uw = w - 4;
      rect(g, ux, uy, uw, 7, C.placa); hline(g, ux, uy, uw, C.placaHi);
      rect(g, ux + 2, uy + 4, uw - 10, 1, C.ranura);
    }
    rect(g, x, y + h - 4, w, 4, L.ink);
  }
  function fondo(g) {
    techo(g, 0, W, { h: 12, c: C.techo, moldura: '#22262e' });
    rect(g, 0, 4, W, 5, C.bandeja); hline(g, 0, 9, W, L.ink);                                 // la bandeja de cables
    for (const x of [140, 150, 266]) { rect(g, x, 10, 2, 9 + (x % 5), ['#e2b444', '#3a6ad0', L.rojo][x % 3]); }
    rect(g, 0, 15, W, FL - 15, C.pared); rect(g, 0, 15, W, 3, C.paredSh);
    rect(g, 96, 22, W - 96, 2, C.filete);                                                      // el filete de Sistemas
    rect(g, 0, FL - 3, W, 3, '#22283a'); hline(g, 0, FL, W, L.ink);
    // suelos: falso suelo técnico (la junta de sus baldosas, el único patrón) y la moqueta del puesto de Eutimio
    rect(g, 0, FL + 1, W, 144 - FL - 1, C.suelo); rect(g, 0, FL + 1, W, 3, C.sueloSh);
    g.save(); g.beginPath(); g.rect(96, FL + 1, 130, 144); g.clip();
    for (let xb = -60; xb <= 380; xb += 22) line(g, Math.round(160 + (xb - 160) * 0.55), FL + 4, xb, 143, C.junta);
    for (const fy of [104, 116, 131]) hline(g, 96, fy, 130, C.junta);
    g.restore();
    rect(g, 226, FL + 1, W - 226, 144 - FL - 1, C.moqueta); rect(g, 226, FL + 1, W - 226, 3, C.moquetaSh); vline(g, 226, FL + 1, 144 - FL, L.ink);
    nucleo(g, 'cpd', FL, { pared: '#3e4458', suelo: '#525866' });
    for (const px0 of [95, 227]) { rect(g, px0 - 1, 15, 7, FL - 15, L.ink); rect(g, px0, 15, 5, FL - 15, C.metalSh); rect(g, px0 + 3, 15, 2, FL - 15, '#4e5058'); }
    // los armarios y el hueco del 27 (lo rellena el objeto, por estado)
    for (const c of CABS) if (c.n !== 27) rack(g, c);
    rect(g, C27.x - 1, CAB_Y - 2, C27.w + 2, CAB_H + 2, L.ink);
    // dos cables gruesos que bajan de la bandeja a los armarios
    line(g, 160, 10, 158, CAB_Y - 2, '#e2b444', 2); line(g, 232, 10, 238, CAB_Y - 2, '#3a6ad0', 2);
    // el puesto de Eutimio: la mampara gris tras su silla, el respaldo de la silla
    caja(g, 248, 50, 58, 34, C.mampara, C.mamparaSh, { sd: 2 }); rect(g, 249, 51, 56, 2, '#8a90a8');
    caja(g, 270, 66, 15, 18, '#2c3040', '#1e2230');
    espumillon(g, 240, 304, 27, { sag: 2, hueco: 3 });                                         // [N1] Navidad
    rotuloZona(g, 152, 15, 'sistemas', { colgado: 5 });
    placaSala(g, 40, 14, 'cpd', { sinSub: true });
  }

  // ---------------------------------------------------------------- objetos
  function rejilla(g) {
    const x = 112, y = 121, w = 36, h = 14;
    polyC(g, [[x + 3, y], [x + w - 3, y], [x + w, y + h], [x, y + h]], '#20242e');
    for (let i = 0; i < 6; i++) { const yy = y + 2 + i * 2, ins = Math.round(3 - i * 0.5); rect(g, x + ins + 1, yy, w - ins * 2 - 2, 1, C.metalHi); }
  }
  function carro(g, view, t) {
    // el carro de consola (KVM) exento, BAJO: ruedas, dos baldas, el teclado y un monitor pequeño. Entre su monitor y
    // las cajas de roscón (contra la pared, detrás) queda pared a la vista: no parece que las cajas estén encima.
    const x = 146, y = 124;
    sombra(g, x + 12, y, 15, 2);
    rect(g, x + 1, y - 14, 3, 12, L.ink); rect(g, x + 20, y - 14, 3, 12, L.ink);
    rect(g, x, y - 3, 4, 3, L.ink); rect(g, x + 20, y - 3, 4, 3, L.ink);
    caja(g, x, y - 14, 24, 4, C.metal, C.metalSh); caja(g, x + 1, y - 17, 10, 3, C.papelSh, null);   // la balda y el teclado
    caja(g, x, y - 7, 24, 4, C.metal, C.metalSh);
    caja(g, x + 11, y - 26, 12, 11, C.papelSh, '#a89a78'); rect(g, x + 13, y - 24, 8, 6, C.crtFondo);
    for (let k = 0; k < 2; k++) hline(g, x + 14, y - 23 + k * 2, 3 + k * 2, C.crt);
    if (((t || 0) % 900) < 450) rect(g, x + 14, y - 19, 2, 1, C.crt);
    void view;
  }
  function nido(g, x, y, w, h, libre, t) {
    rect(g, x + 1, y + 1, w - 2, h - 5, '#121620');
    [['#e2b444', 3, 8], ['#3a6ad0', 8, 12], [C.rojo, 14, 9], ['#8a8c96', 20, 14], ['#2fa6a0', 26, 10]].forEach(([c, dx, len]) => rect(g, x + dx, y + 2, 2, len, c));
    rect(g, x + 2, y + 28, w - 4, 2, C.metalSh);                                               // la balda
    caja(g, x + 3, y + 21, 13, 7, C.papelSh, '#a89a78'); rect(g, x + 5, y + 20, 9, 1, C.papel);   // la matricial
    rect(g, x + 6, y + 30, 6, h - 46, C.papel); for (let yy = y + 31; yy < y + h - 17; yy += 3) { px(g, x + 6, yy, C.texto); px(g, x + 11, yy, C.texto); }
    caja(g, x + 17, y + 17, 13, 11, '#24222a', null); rect(g, x + 19, y + 19, 9, 7, libre ? '#1a1c24' : C.crtFondo);   // el monitor verde
    if (!libre) { for (let k = 0; k < 3; k++) hline(g, x + 20, y + 20 + k * 2, 3 + ((k * 5) % 6), C.crt); if ((Math.floor((t || 0) / 400) & 1) === 0) rect(g, x + 24, y + 24, 2, 1, C.crt); }
    caja(g, x + 18, y + 37, 10, 5, C.atun, C.atunSh); caja(g, x + 19, y + 42, 9, 5, C.atun, C.atunSh);   // los tápers de atún
    caja(g, x + 20, y + 30, 8, 7, C.posit, C.positSh); hline(g, x + 22, y + 32, 4, C.texto); hline(g, x + 22, y + 34, 3, C.texto);   // «Gracias, Tadeo»
    caja(g, x + 2, y + h - 13, w - 4, 9, C.manta, C.mantaSh); rect(g, x + 3, y + h - 10, w - 6, 2, '#c85a4a');   // la manta
    for (let k = 0; k < 14; k++) px(g, x + 3 + k * 2, y + h - 13, C.papel);                    // las catorce habas
    caja(g, x + w - 11, y + h - 17, 8, 5, C.papel, C.papelSh);                                  // el cojín
    sillaPlegable(g, x + 2, y + h - 4);
  }
  function hoja(g, x, y, h, ancho) {
    // la hoja de la puerta, abierta hacia fuera (hacia la izquierda), con la pegatina del revés
    const x0 = x + 1, x1 = x - ancho;
    polyC(g, [[x0, y + 10], [x1, y + 3], [x1, y + h], [x0, y + h - 4]], '#4a5064');
    const p0 = x1 + Math.round(ancho * 0.25);
    rect(g, p0, y + 38, Math.max(5, Math.round(ancho * 0.55)), 7, C.papelSh); kit.micro(g, 'ON', p0 + 1, y + 40, C.rojoSh);
  }
  function armario27(g, view, t) {
    const { x, w } = C27, y = CAB_Y, h = CAB_H;
    const st = String(view.state || 'cerrado'), libre = st === 'vacio', a3 = !!view.flag('acto_3_iniciado'), T = t || 0;
    // delante, el charco de luz: FRÍA (cerrado) o VERDE (abierto). Un plano liso translúcido
    if (!libre) { g.save(); g.globalAlpha = 0.22; ellipse(g, x + w / 2 - (st === 'cerrado' ? 0 : 4), 105, 22, 4, st === 'cerrado' ? '#5ab0ff' : '#8aff70'); g.restore(); }
    if (st === 'cerrado') {
      caja(g, x, y - 2, w, h + 2, '#3a4050', null); hline(g, x + 1, y - 1, w - 2, '#5a6070');
      for (let k = 0; k < 5; k++) hline(g, x + 4, y + 6 + k * 2, w - 8, L.ink);                // la rejilla de ventilación
      caja(g, x + (w >> 1) - 7, y + 19, 14, 8, C.papel, null); mc(g, '27', x + (w >> 1), y + 21, L.ink);
      caja(g, x + 3, y + 33, w - 6, 22, C.papel, C.papelSh, { ink: C.rojo });                   // «NO ABRIR»
      ellipse(g, x + 8, y + 39, 3, 3, C.rojo); px(g, x + 8, y + 39, C.papel);
      mc(g, 'NO', x + 18, y + 37, C.rojo); mc(g, 'ABRIR', x + 16, y + 44, C.rojo);
      hline(g, x + 6, y + 51, 20, C.texto);
      rect(g, x + w - 6, y + 27, 3, 9, L.ink); rect(g, x + w - 5, y + 28, 1, 7, C.metalHi);    // la manilla
      rect(g, x + 4, y + h - 9, w - 8, 3, L.ink);                                                // la rendija del papel
      if (a3) for (let s = 0; s < 6; s++) rect(g, x + 5 + s * 4, y + h - 8, 2, 1, C.crt);       // «teclea, con faltas»
    } else if (st === 'entreabierto') {
      caja(g, x, y - 2, w, h + 2, '#121620', null);
      nido(g, x, y, w, h, false, T);
      polyC(g, [[x + 1, y + 10], [x + 14, y + 8], [x + 14, y + h - 3], [x + 1, y + h - 4]], '#3a4050');
      caja(g, x + 3, y + 33, 9, 16, C.papel, null); mc(g, 'NO', x + 7, y + 39, C.rojo);
      hoja(g, x, y, h, 4);
    } else {
      caja(g, x, y - 2, w, h + 2, '#121620', null);
      nido(g, x, y, w, h, libre, T);
      hoja(g, x, y, h, 12);
    }
    // el LED de estado: naranja intermitente (cerrado, imprimiendo) / verde fijo (abierto) / apagado (vacío)
    if (!libre) { const k = Math.floor(T / (a3 ? 110 : 480)) % 3; rect(g, x + w - 5, y + 13, 2, 2, st === 'cerrado' ? ['#ff8030', '#ffd040', '#ff5030'][k] : C.verde); }
    else rect(g, x + w - 5, y + 13, 2, 2, C.metalSh);
  }
  // el papel continuo: una TIRA perforada, plegada en acordeón; 'asoma' · 'tensa' · 'recogida' · 'corre'
  function tira(g, pts, wd, avance) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], cy = (y0 + y1) / 2, w = wd * (0.55 + 0.45 * (cy - 91) / 40);
      poly(g, [[x0 - w / 2 - 1, y0], [x0 + w / 2 + 1, y0], [x1 + w / 2 + 1, y1 + 1], [x1 - w / 2 - 1, y1 + 1]], L.ink);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = wd * (0.55 + 0.45 * (cy - 91) / 40);
      const fold = ((i + avance) >> 1) & 1;
      poly(g, [[x0 - w / 2, y0], [x0 + w / 2, y0], [x1 + w / 2, y1], [x1 - w / 2, y1]], fold ? C.papel : C.papelSh);
      if (i % 2 === 0) { px(g, Math.round(cx - w / 2) + 1, Math.round(cy), C.texto); px(g, Math.round(cx + w / 2) - 2, Math.round(cy), C.texto); }
    }
  }
  function acordeon(g, cx, yb, n, ancho) {
    sombra(g, cx, yb + 3, ancho / 2 + 3, 2);
    for (let k = 0; k < n; k++) {
      const yy = yb + 1 - k * 2, ww = ancho - (k & 1) * 3 - (k >> 1), xx = cx - (ww >> 1);
      rect(g, xx - 1, yy - 1, ww + 2, 4, L.ink); rect(g, xx, yy, ww, 2, k & 1 ? C.papelSh : C.papel);
      px(g, xx + 1, yy, C.texto); px(g, xx + ww - 2, yy, C.texto);
    }
  }
  function papel(g, view, t) {
    const st = String(view.state || 'asoma'), T = t || 0, sx = 183, sy = 91;
    if (st === 'corre') {
      // E5 §2.4: sale A CHORRO (los pliegues bajan 1 px cada 120 ms) y se amontona en acordeón
      const off = Math.floor(T / 120), pileY = 112, x0 = sx + 1, x1 = sx + 9;
      for (let yy = sy; yy < pileY - 6; yy++) {
        const u = (yy - sy) / (pileY - 6 - sy), cx = Math.round(x0 + (x1 - x0) * u), w = Math.round(9 + 3 * u);
        rect(g, cx - (w >> 1) - 1, yy, w + 2, 1, L.ink);
        hline(g, cx - (w >> 1), yy, w, ((((yy - sy) - off) >> 2) & 1) ? C.papel : C.papelSh);
        if ((((yy - sy) - off) & 1) === 0) { px(g, cx - (w >> 1) + 1, yy, C.texto); px(g, cx + (w >> 1) - 2, yy, C.texto); }
      }
      acordeon(g, x1 + 1, pileY, 7, 20);
      rect(g, sx - 5, sy - 1, 11, 2, C.papel);
      return;
    }
    let pts;
    if (st === 'tensa') { pts = []; for (let i = 0; i <= 34; i++) { const u = i / 34; pts.push([sx + u * 22, sy + u * 38 + Math.sin(u * Math.PI) * -1.5]); } }
    else if (st === 'recogida') { pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([sx + Math.sin(u * 2), sy + u * 8]); } acordeon(g, sx + 1, 109, 5, 15); }
    else { pts = []; for (let i = 0; i <= 44; i++) { const u = i / 44; pts.push([sx + 4 + Math.sin(u * 5.2) * 9 * (0.4 + u) + u * 14, sy + 2 + u * 37]); } }
    tira(g, pts, st === 'tensa' ? 7 : 11, st === 'asoma' ? Math.floor(T / 700) % 2 : 0);
    if (st !== 'tensa') rect(g, sx - 5, sy - 1, 11, 2, C.papel);
  }
  function ventilador(g, view, t) {
    const x = 214, y = 99;
    sombra(g, x, y + 1, 10, 2);
    ellipse(g, x, y - 1, 8, 3, L.ink); ellipse(g, x, y - 1, 7, 2, C.metalSh);
    rect(g, x - 1, y - 36, 3, 35, L.ink); vline(g, x, y - 36, 35, C.metal);
    const cx = x, cy = y - 43, R = 11;
    ellipse(g, cx, cy, R + 1, R + 1, L.ink); ellipse(g, cx, cy, R, R, '#2a2e3a'); ellipse(g, cx, cy, R - 1, R - 1, '#3a3f4e');
    const k = Math.floor((t || 0) / 90) % 2;
    for (let b = 0; b < 3; b++) { const a = b * Math.PI * 2 / 3 + k * 0.5; line(g, cx, cy, Math.round(cx + Math.cos(a) * 8), Math.round(cy + Math.sin(a) * 8), C.metalHi, 3); }
    ellipse(g, cx, cy, 2, 2, L.ink);
    // la cuña: papel blanco doblado calzando la pata (se lee a 1×)
    polyC(g, [[x - 9, y - 32], [x + 2, y - 32], [x + 2, y - 25]], C.papel);
    px(g, x - 4, y - 30, C.texto); px(g, x - 2, y - 29, C.texto);
    void view;
  }
  function libro(g) {
    // el libro de visitas, abierto en su atril, con el boli atado de un cordel
    const x = 232, y = 99;
    sombra(g, x, y + 1, 8, 2);
    ellipse(g, x, y - 1, 7, 2, L.ink); rect(g, x - 1, y - 29, 3, 28, L.ink); vline(g, x, y - 29, 28, C.maderaHi);
    polyC(g, [[x - 10, y - 35], [x + 10, y - 35], [x + 9, y - 29], [x - 9, y - 29]], C.papel);
    vline(g, x, y - 34, 5, C.papelSh);
    for (let k = 0; k < 2; k++) { hline(g, x - 7, y - 33 + k * 2, 5, C.texto); hline(g, x + 2, y - 33 + k * 2, 5, C.texto); }
    line(g, x + 8, y - 30, x + 10, y - 22, C.metalSh); rect(g, x + 9, y - 22, 2, 2, '#3a6ad0');
  }
  function contador(g, view) {
    const { x, y, w, h } = CNT;
    caja(g, x, y, w, h, '#1c1416', null);
    mc(g, 'TICKETS ABIERTOS', x + w / 2, y + 2, '#ff7a6a');
    rect(g, x + 11, y + 8, 46, 10, '#0e0406');
    const n = Math.max(0, Math.floor(Number(view.flag('paco_tickets')) || 48211)), s = String(n);
    const txt = s.length > 3 ? s.slice(0, s.length - 3) + '.' + s.slice(-3) : s;
    const tw = txt.split('').reduce((a, ch) => a + (ch === '.' ? 2 : 6), 0);
    sevenSeg(g, txt, x + (w >> 1) - (tw >> 1), y + 9, '#ff3a30', '#2a0a0c');
  }
  function mesaEutimio(g, view, t) {
    // la mesa de Eutimio (le tapa de la cintura abajo): tablero claro, cajonera, el archivador TICKETS y el CRT de lado
    const { x, y, w } = MESA;
    sombra(g, x + w / 2, 105, w / 2 + 5, 3);
    caja(g, x, y + 4, w, 21, C.metal, C.metalSh, { sd: 2 });
    rect(g, x + 4, y + 8, 26, 16, '#2a2e3a');                                                  // el hueco de las rodillas
    for (let i = 0; i < 3; i++) { caja(g, x + w - 18, y + 7 + i * 6, 14, 5, C.metalHi, C.metal); rect(g, x + w - 13, y + 9 + i * 6, 4, 1, L.ink); }
    caja(g, x - 2, y, w + 4, 5, '#dcdad0', '#b4b0a4');
    const bx = 240, by = y - 9;                                                                 // el registro: un archivador gordísimo, tumbado
    caja(g, bx, by, 31, 9, C.rojo, C.rojoSh); rect(g, bx + 2, by + 2, 27, 5, C.papel); mc(g, 'TICKETS', bx + 15, by + 2, L.ink);
    for (let k = 0; k < 4; k++) rect(g, bx + 31, by + 1 + k * 2, 2, 1, C.papel);
    rect(g, 276, y + 1, 3, 3, C.posit); rect(g, 281, y + 1, 3, 3, '#f0a0c0');
    const mx = 289, my = y - 15;                                                                // el CRT, de lado, mirando a Eutimio
    caja(g, mx, my, 13, 15, C.papelSh, '#a89a78'); rect(g, mx + 2, my + 2, 9, 8, C.crtFondo);
    for (let k = 0; k < 3; k++) hline(g, mx + 3, my + 3 + k * 2, 3 + ((k * 3) % 5), C.crt);
    if (((t || 0) % 800) < 400) rect(g, mx + 3, my + 9, 2, 1, C.crt);
    void view;
  }
  function ratones(g) {
    const x = 301, y = 102;
    sombra(g, x + 8, y, 10, 2);
    caja(g, x - 1, y - 14, 18, 15, C.madera, C.maderaSh);
    caja(g, x + 1, y - 11, 14, 7, C.papel, null); kit.micro(g, 'RATAS', x + 2, y - 10, L.ink);
    for (let k = 0; k < 4; k++) { ellipse(g, x + 3 + k * 4, y - 16 - (k % 2), 3, 2, L.ink); ellipse(g, x + 3 + k * 4, y - 16 - (k % 2), 2, 1, '#dcdad0'); }
    line(g, x + 3, y - 18, x - 3, y - 13, L.ink);
  }
  function maquina(g) {
    // la máquina de bocadillos: roja, con las espirales vacías y la última fila, la del atún, también vacía
    const { x, y, w, h } = MAQUINA;
    sombra(g, x + w / 2, y + h, 9, 2);
    caja(g, x, y, w + 1, h, '#a8302a', '#7a1e1a');
    rect(g, x + 1, y + 1, w - 2, 3, '#e8c860');
    caja(g, x + 1, y + 5, 10, 20, '#142030', null);
    for (let k = 0; k < 4; k++) hline(g, x + 2, y + 10 + k * 4, 8, C.metalSh);
    hline(g, x + 2, y + 23, 8, C.papel); px(g, x + 4, y + 23, '#3a6aa8'); px(g, x + 7, y + 23, '#3a6aa8');   // la etiqueta del atún
    rect(g, x + 11, y + 7, 2, 7, C.metal); px(g, x + 11, y + 16, '#ffd84a');
    rect(g, x + 3, y + 26, 7, 2, L.ink);
  }
  function regletero(g, view, t) {
    const { x, y, w, h } = REG;
    const r3 = String(view.state || 'encendida') !== 'apagada';
    rect(g, x, 0, 3, y, L.ink); vline(g, x + 1, 0, y, C.metal);                                 // el cable de la R-3, al techo
    for (let yy = 12; yy < y - 4; yy += 16) rect(g, x - 1, yy, 5, 2, C.papel);
    sombra(g, x + w / 2, y + h + 1, w / 2 + 2, 1.5);
    caja(g, x - 1, y - 1, w + 2, h + 2, C.madera, C.maderaSh);
    for (let i = 0; i < 5; i++) {
      const ry = y + 1 + i * 4, on = (i === 2 ? r3 : true) && REGLETERO.off !== i + 1;
      rect(g, x + 12, ry, w - 14, 3, C.metalHi); hline(g, x + 12, ry + 2, w - 14, C.metalSh);
      for (let k = 0; k < 4; k++) px(g, x + 15 + k * 5, ry + 1, L.ink);
      px(g, x + w - 4, ry + 1, on ? C.verde : C.verdeSh);
      if (i === 4) rect(g, x + 2, ry, 9, 3, C.rojo); else if (i !== 2) { rect(g, x + 2, ry, 9, 3, C.papel); hline(g, x + 3, ry + 1, 5, C.texto); }
    }
    // el pósit de Eutimio sobre la R-3, un poco torcido y más grande que la etiqueta
    caja(g, x + 1, y + 8, 11, 6, C.posit, C.positSh); hline(g, x + 3, y + 10, 6, C.texto);
    void t;
  }
  function cajasRoscon(g, view) {
    // las catorce cajas de roscón, vacías y aplastadas, junto al 27 (Actos I-II); la de arriba, abierta por dentro
    if (view.flag && view.flag('acto_3_iniciado')) return;
    const { x, y } = CAJAS;
    sombra(g, x + 8, y + 2, 10, 2);
    caja(g, x - 1, y - 14, 18, 16, '#c89a5a', '#a07840');
    for (let k = 0; k < 7; k++) hline(g, x, y - 12 + k * 2, 16, '#8a6436');
    for (const k of [0, 3, 5]) rect(g, x + 10, y - 13 + k * 2, 1, 2, C.rojo);
    caja(g, x, y - 19, 16, 5, '#f6eedc', '#cdbf9a'); polyC(g, [[x, y - 19], [x + 16, y - 19], [x + 13, y - 24], [x + 3, y - 24]], '#e8dcc0');
    rect(g, x + 4, y - 18, 8, 2, '#d49a48');
  }

  // ---------------------------------------------------------------- animación: las LED de los armarios
  function leds(g, view, t) {
    const T = t || 0;
    for (const [x, y, kind, seed] of LEDS) {
      const per = 300 + (seed % 7) * 260, phase = Math.floor((T + seed * 37) / per);
      const h = ((phase * 2654435761 + seed * 97) >>> 0) % 100 / 100;
      const on = h < (kind === 0 ? 0.9 : kind === 1 ? 0.55 : 0.4);
      g.fillStyle = on ? ['#5cff5c', '#ffb038', '#4aa8ff', '#ff6a5a'][kind] : '#14181e';
      g.fillRect(x, y, 2, 1);
    }
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    armario_27: { ...Lo.armario_27, draw: (g, v, t) => armario27(g, v, t) },
    papel_continuo: { ...Lo.papel_continuo, sprites: { asoma: papel, tensa: papel, recogida: papel, corre: papel, default: papel } },
    ventilador: { ...Lo.ventilador, draw: ventilador },
    libro_visitas: { ...Lo.libro_visitas, draw: (g) => libro(g) },
    contador_tickets: { ...Lo.contador_tickets, draw: (g, v) => contador(g, v) },
    registro_tickets: { ...Lo.registro_tickets, draw: mesaEutimio },
    cementerio_ratones: { ...Lo.cementerio_ratones, draw: (g) => ratones(g) },
    maquina_bocadillos: { ...Lo.maquina_bocadillos, draw: (g) => maquina(g) },
    regleta_r3: { ...Lo.regleta_r3, sprites: { encendida: regletero, apagada: regletero, default: regletero } },
    rejilla_cpd: { ...Lo.rejilla_cpd, draw: (g) => rejilla(g) },
    cajas_roscon: { ...Lo.cajas_roscon, draw: (g, v) => cajasRoscon(g, v) },
    carro_kvm: { ...Lo.carro_kvm, draw: carro },
  };
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    foreground() {},
    animate: leds,
    overlay() {},
  };
}

// ---------------------------------------------------------------- planos detalle (api.detalle), en limpio
/** El regletero de cerca: cinco regletas con sus etiquetas legibles; el pósit de Eutimio tapa la de la R-3. */
export function planoRegleteroLimpio(g, r, t, o = {}, REGLETERO = { off: 0 }) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, C.madera); rect(g, x, y + h - 4, w, 4, C.maderaSh);
  for (const [sx, sy] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) { rect(g, sx - 1, sy - 1, 3, 3, L.ink); px(g, sx, sy, C.metalHi); }
  const rowH = 15, gap = 4, top = y + 6;
  const NOMBRES = ['NÓMINAS', 'ASCENSOR', '', 'GERTRUDIS', 'NO TOCAR NUNCA'];
  for (let i = 0; i < 5; i++) {
    const ry = top + i * (rowH + gap), on = (i === 2 ? o.r3 !== false : true) && REGLETERO.off !== i + 1;
    const cab = ['#e2b444', '#3a6ad0', C.metal, '#2fa6a0', C.rojo][i];
    rect(g, x + w - 14, ry + 5, 14, 5, L.ink); rect(g, x + w - 14, ry + 6, 14, 3, cab);
    const bx = x + 112, bw = w - 128;
    caja(g, bx, ry, bw, rowH, C.metalHi, C.metal);
    for (let k = 0; k < 4; k++) { const cx = bx + 8 + k * 17; ellipse(g, cx, ry + 7, 5, 5, L.ink); ellipse(g, cx, ry + 7, 4, 4, C.metal); px(g, cx - 2, ry + 7, L.ink); px(g, cx + 2, ry + 7, L.ink); }
    caja(g, bx + 21, ry + 3, 9, 9, i === 2 ? C.metalSh : '#24222a', null);
    const sw = bx + bw - 12;
    caja(g, sw, ry + 3, 8, 9, on ? '#e03020' : '#501010', null); rect(g, sw + 1, ry + 4, 6, 3, on ? '#ff8070' : '#702020');
    rect(g, bx - 4, ry + 2, 3, rowH - 4, C.papel);
    const lx = x + 8, lw = 100;
    caja(g, lx, ry, lw, rowH, i === 4 ? C.rojo : C.papel, i === 4 ? C.rojoSh : C.papelSh);
    const tinta = i === 4 ? '#ffffff' : '#1a1a2a';
    drawText(g, 'R-' + (i + 1), lx + 3, ry + 2, tinta, { outline: null });
    if (NOMBRES[i]) drawText(g, NOMBRES[i], lx + 22, ry + 2, tinta, { outline: null });
  }
  const py = top + 2 * (rowH + gap) - 4;
  caja(g, x + 27, py, 84, rowH + 8, '#f4e258', '#c8b030');
  kit.micro(g, 'NI AUNQUE LO DIGA', x + 29, py + 4, '#2a3a8a');
  kit.micro(g, 'EL TICKET 3. EUTIMIO', x + 29, py + 12, '#2a3a8a');
  rect(g, x + w - 7, y, 3, top + 2 * (rowH + gap) + 6 - y, L.ink); vline(g, x + w - 6, y, top + 2 * (rowH + gap) + 6 - y, C.metal);
  void t;
}

/** Primer plano de Brais en su nido (plan §4.6), en limpio: el armario por dentro en planos y Brais (su muñeco limpio,
 *  de medio cuerpo, a 3×) con la cara verde del monitor. 160×100. */
export function primerPlanoRubenLimpio(g, r, t) {
  const { x, y, w, h } = r, T = t || 0;
  rect(g, x, y, w, h, '#0c1a12');
  [['#e2b444', 6, 24], ['#3a6ad0', 18, 34], [C.rojo, 30, 20], ['#8a8c96', 118, 30], ['#2fa6a0', 132, 22], ['#e2b444', 146, 36]].forEach(([c, dx, len]) => rect(g, x + dx, y, 3, len, c));
  rect(g, x + 2, y + 36, 40, 3, C.metalSh); rect(g, x + w - 38, y + 32, 36, 3, C.metalSh);   // las baldas
  caja(g, x + 6, y + 24, 28, 12, C.papelSh, '#a89a78'); rect(g, x + 10, y + 22, 20, 2, C.papel);   // la matricial
  caja(g, x + w - 36, y + 6, 32, 24, '#24222a', null); rect(g, x + w - 33, y + 9, 26, 18, C.crtFondo);   // el monitor verde
  for (let k = 0; k < 4; k++) hline(g, x + w - 31, y + 11 + k * 3, 8 + ((k * 7) % 12), C.crt);
  if ((Math.floor(T / 350) & 1) === 0) rect(g, x + w - 13, y + 22, 3, 2, C.crt);
  caja(g, x + w - 32, y + 36, 11, 6, C.atun, C.atunSh); caja(g, x + w - 20, y + 36, 11, 6, C.atun, C.atunSh);
  caja(g, x + w - 16, y + 45, 10, 9, C.posit, C.positSh);
  sillaPlegable(g, x + 4, y + h - 1, 2);
  // Brais: su muñeco limpio (sudadera celeste, cascos al cuello, ojeras), de la coronilla a la cintura, a 3×
  try {
    const sp = ACTORS.ruben.sprite, cv = getFrame(sp, 'talk', 'down', Math.floor(T / 140) % 3).canvas;
    const [hx, hy] = (sp.cabeza && sp.cabeza.movil) || [0, 0];
    const sw = 24, shh = Math.ceil((h - 6) / 3);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = false;
    g.drawImage(cv, hx, hy, sw, shh, Math.round(x + w / 2 - sw * 1.5) - 4, y + 6, sw * 3, shh * 3);
    g.restore();
  } catch (e) { /* sin sprite: el nido solo */ }
}

/** «MIENTRAS, EN LA REDACCIÓN» (E6 §2.1), en limpio: la Redacción a oscuras en planos; el monitor de Yoli (el único
 *  que da luz) con su silueta delante y la linterna de Anselmo que cruza. `c` = { pub }. */
export function planoRedaccionOscurasLimpio(g, r, t, c = {}) {
  const { x, y, w, h } = r, T = t || 0;
  rect(g, x, y, w, h, '#080a12');
  const sx = x + 62, sy = y + 6, sw = 120, sh = 26;                                            // la pantalla de métricas, apagada
  caja(g, sx - 2, sy - 2, sw + 4, sh + 4, '#1a1c26', null); rect(g, sx, sy, sw, sh, '#10121a');
  line(g, sx + 8, sy + sh - 4, sx + 26, sy + 3, '#181b26');
  vline(g, sx + (sw >> 1), sy + sh + 2, 6, '#1a1c26');
  rect(g, x, y + 72, w, 3, '#161822'); rect(g, x, y + 75, w, h - 75, '#0c0d14');                // las mesas, en silueta
  for (let k = 0; k < 5; k++) rect(g, x + 118 + k * 26, y + 60, 16, 12, '#12131c');
  const mx = x + 22, my = y + 44, mw = 40, mh = 26;                                            // el monitor de Yoli
  g.save(); g.globalAlpha = 0.22; poly(g, [[mx - 6, my + mh + 6], [mx + mw + 30, my + mh + 6], [mx + mw + 12, my - 4], [mx + 4, my - 4]], '#7fa4ff'); g.restore();
  caja(g, mx, my, mw, mh, '#1c1e2a', null); rect(g, mx + 2, my + 2, mw - 4, mh - 6, '#1e3a7a');
  rect(g, mx + mw / 2 - 3, my + mh, 6, 2, '#1c1e2a');
  if (c.pub) {
    const on = (Math.floor(T / 400) & 1) === 0;
    rect(g, mx + 2, my + 2, mw - 4, mh - 6, on ? '#0e3a1c' : '#0a2414');
    kit.micro(g, 'PUBLICADO', mx + mw / 2, my + 9, on ? '#6dff8a' : '#2f8a48', { align: 'center' });
  } else {
    kit.micro(g, 'GUARDANDO', mx + mw / 2, my + 6, '#dfe8ff', { align: 'center' });
    kit.micro(g, '.'.repeat(1 + (Math.floor(T / 300) % 3)), mx + 6, my + 13, '#dfe8ff');
  }
  // Yoli, de espaldas, de cara al monitor: hombros, cabeza y la coleta, con el filo fucsia de la luz
  const yx = x + 74, yy = y + 64;
  ellipse(g, yx, yy + 18, 16, 11, '#140b16'); hline(g, yx - 14, yy + 9, 10, '#c83a8a');
  rect(g, yx - 3, yy + 6, 6, 4, '#140b16');
  ellipse(g, yx, yy, 8, 9, '#2a1222'); vline(g, yx - 8, yy - 3, 6, '#c83a8a');
  ellipse(g, yx + 3, yy - 10, 4, 3, '#2a1222');
  // la linterna de Anselmo: entra por la derecha (1 px cada 60 ms). Él, en silueta (el chaleco ancho y la cabeza), con
  // la linterna en la mano; un cono de luz amarilla, plano y claro, hasta el círculo que pinta en el suelo
  const lx = Math.max(x + 104, x + w - 26 - Math.floor(T / 60));
  const fx = lx + 24, fy = y + 62;                                                             // la boca de la linterna
  g.save();
  g.globalAlpha = 0.38; poly(g, [[fx, fy - 2], [fx, fy + 3], [lx - 16, y + 88], [lx + 14, y + 79]], '#fff2a8');
  g.globalAlpha = 0.6; ellipse(g, lx - 1, y + 84, 16, 6, '#fff2a8');
  g.restore();
  const ax = lx + 36;                                                                          // Anselmo, en silueta
  ellipse(g, ax, y + 74, 15, 12, '#1a1c24'); rect(g, ax - 15, y + 74, 30, h, '#1a1c24');
  rect(g, ax - 14, y + 66, 28, 2, '#4a4e58');                                                 // el filo del chaleco acolchado
  ellipse(g, ax, y + 54, 7, 8, '#1a1c24');
  rect(g, fx, fy - 2, 12, 5, L.ink); rect(g, fx + 1, fy - 1, 10, 3, '#5a5e68');                // la linterna
  rect(g, fx - 1, fy - 2, 2, 5, '#fffbe6');                                                    // la boca, encendida
  rect(g, fx + 10, fy - 1, 5, 4, '#1a1c24');                                                   // la mano
}
