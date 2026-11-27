// ARTE de Administración, «La Ventanilla» (`administracion`). Misma
// geometría, mismos hotspots, walkboxes, entradas, estados y posiciones que administracion.art.js: aquí solo cambia CÓMO
// se pinta.
//   · paleta corta: pared SALVIA pálida de sanatorio (sin verde vivo: el verde es de Bruno), zócalo gris pizarra con el
//     filete verde de Administración, terrazo crema en baldosa grande (el único patrón); la moqueta GRANATE del despacho
//     de Controlling; acentos: el rojo de los sellos, del dispensador y del «TRIPLICADO», el naranja del banco;
//   · cada cosa que un «Mirar» describe sigue ahí: la boca del pasillo a Marketing, el cartel del horario, el dispensador
//     que marca 0, la pared de notas de gasto rechazadas enmarcadas, el cartel del triplicado (con los otros dos debajo),
//     la ventanilla (cabina de cristal con su rótulo y el agujerito), los sellos, las tres tazas, el sobre de la cesta,
//     el roscón de los tres sellos, la puerta de Controlling, la coma enmarcada, las torres de contratos leídos, el
//     archivador EJEMPLARES; el banco de espera y la mesa de Evaristo con su lupa; el reloj de Begoña, a las 19:07;
//   · Navidad: el espumillón pelado sobre la cabina;
//   · fuera el atrezo mudo: los postes con la cinta de la cola, el paraguas y el cubo de primer plano, la revista y la
//     telaraña del banco, las huellas mojadas, la cornamenta de la pared de trofeos, el detector de humo, las manchas,
//     el calendario y el «NO TOCAR» del archivador, y los halos del fluorescente.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, techo, pared, suelo, espumillon, placaSala, umbral, cartel } from './lib-limpio.js';

const C = {
  pared: '#cdd3b6', paredSh: '#b2b99a', zocalo: '#55605c', filete: '#8ac060',
  terrazo: '#cfc6a8', terrazoSh: '#b0a686', junta: '#a89e80',
  moqueta: '#7a2a34', moquetaSh: '#5a1c26', archivo: '#7a7e88',
  cabina: '#e8dcb4', cabinaSh: '#c8b88a', cristal: '#bfe0dc', metal: '#9a9ca4', metalSh: '#6a6c74',
  rotulo: '#123a2a', rotuloTx: '#8af0a8',
  naranja: '#e07a2c', naranjaSh: '#a8541a', rojo: '#cc2c20', morado: '#5a3a8a',
  acero: '#6a8a6a', aceroSh: '#4a6a4a', pasillo: '#55604e', comercial: '#b67c60',
};

export function administracionLimpia(art, G) {
  const { W, FL, BENCH_ZY } = G;

  // ---------------------------------------------------------------- fondo
  function pasillo(g) {
    // la BOCA DEL PASILLO (sin puerta) a Marketing: el pasillo en perspectiva y, al fondo, Comercial
    const x0 = 4, x1 = 40, top = 30, fx0 = 15, fx1 = 30, ftop = 46, fbot = 80;
    rect(g, x0 - 4, top - 4, x1 - x0 + 8, FL - top + 4, L.ink); rect(g, x0 - 3, top - 3, x1 - x0 + 6, FL - top + 3, C.metal);
    rect(g, x0, top, x1 - x0, FL - top, C.pasillo);
    poly(g, [[x0, top], [x1, top], [fx1, ftop], [fx0, ftop]], '#3e4838');
    poly(g, [[x0, top], [fx0, ftop], [fx0, fbot], [x0, FL]], '#6e7a64');                         // las paredes del pasillo
    poly(g, [[x1, top], [fx1, ftop], [fx1, fbot], [x1, FL]], '#4a5444');
    poly(g, [[x0, FL], [fx0, fbot], [fx1, fbot], [x1, FL]], '#8a8e7a');
    rect(g, fx0, ftop, fx1 - fx0, fbot - ftop, C.comercial); hline(g, fx0, ftop + 14, fx1 - fx0, kit.DEPTO.comercial.c);
    caja(g, fx1 - 8, fbot - 15, 7, 12, L.papel, L.papelSh); px(g, fx1 - 5, fbot - 12, C.rojo);      // la impresora de la tercera
    placaSala(g, 4, 9, 'ecosistema', { flecha: '<' });
    umbral(g, x0, FL + 1, x1 - x0, 6, kit.DEPTO.marketing.c);
  }
  function horario(g) {
    const x = 42, y = 30, w = 36, h = 28;
    caja(g, x, y, w, h, L.blanco, L.papelSh);
    rect(g, x + 1, y + 1, w - 2, 8, C.rojo);
    kit.micro(g, 'ATENCIÓN', x + (w >> 1), y + 3, L.blanco, { align: 'center' });
    kit.micro(g, '19:00 A', x + (w >> 1), y + 12, L.ink, { align: 'center' });
    kit.micro(g, '19:15', x + (w >> 1), y + 19, C.rojo, { align: 'center' });
  }
  function dispensador(g) {
    const x = 46, y = 64;
    sombra(g, x + 8, 98, 10, 2);
    rect(g, x + 5, y + 22, 6, 13, L.ink); rect(g, x + 6, y + 22, 4, 12, C.metal);
    caja(g, x, y + 32, 16, 4, C.metal, C.metalSh);
    caja(g, x, y, 16, 22, C.rojo, L.rojoSh, { sd: 2 });
    rect(g, x + 3, y + 3, 10, 6, L.ink); kit.micro(g, '0', x + 7, y + 3, '#ff6a5a', { registrar: false });
    rect(g, x + 3, y + 12, 10, 5, L.blanco); kit.micro(g, '1', x + 7, y + 12, L.ink, { registrar: false });
  }
  function rechazadas(g) {
    // la pared de trofeos: cinco notas de gasto enmarcadas en oro, con su sello RECHAZADO en rojo y su placa
    const x0 = 79, y0 = 16, w = 78, h = 22;
    caja(g, x0, y0, w, h, L.madera, L.maderaSh);
    for (let i = 0; i < 5; i++) {
      const fx = x0 + 4 + Math.round(i * 14.6), fy = y0 + 3;
      caja(g, fx, fy, 12, 16, L.laton, L.latonSh);
      rect(g, fx + 2, fy + 2, 8, 9, L.blanco);
      line(g, fx + 2, fy + 9, fx + 9, fy + 4, C.rojo); line(g, fx + 2, fy + 10, fx + 9, fy + 5, C.rojo);
      rect(g, fx + 3, fy + 12, 6, 2, L.latonSh);
    }
  }
  function triplicado(g) {
    const x = 79, y = 39, w = 78, h = 52;
    // debajo asoman otros dos iguales («debajo hay otro igual. Y debajo, otro.»)
    rect(g, x + 3, y + 3, w, h, L.ink); rect(g, x + 2, y + 2, w, h, L.papelSh); rect(g, x + 4, y + 4, w - 2, h - 2, '#b8a882');
    caja(g, x, y, w, h, L.blanco, L.papelSh);
    rect(g, x + 1, y + 1, w - 2, 8, C.morado);
    kit.texto(g, 'AVISO AL PERSONAL', x + 2, y + 2, w - 4, 6, { color: L.blanco, fuente: 'micro', pad: 0 });
    kit.texto(g, 'TODA NOTA', x + 2, y + 10, w - 4, 6, { color: L.ink, fuente: 'micro', pad: 0 });
    kit.texto(g, 'DE GASTO, POR', x + 2, y + 16, w - 4, 6, { color: L.ink, fuente: 'micro', pad: 0 });
    kit.texto(g, 'TRIPLICADO', x + 2, y + 21, w - 4, 10, { color: C.rojo, fuente: 'juego', pad: 0 });
    kit.texto(g, 'SIN EXCEPCIONES', x + 2, y + 31, w - 4, 6, { color: L.ink, fuente: 'micro', pad: 0 });
    kit.texto(g, '- ADMINISTRACIÓN', x + 2, y + 38, w - 4, 6, { color: L.texto, fuente: 'micro', pad: 0 });
    for (let i = 0; i < 3; i++) { const sx = x + 8 + i * 22, sy = y + 44 + (i & 1); rect(g, sx, sy, 16, 5, C.rojo); rect(g, sx + 1, sy + 1, 14, 3, L.blanco); hline(g, sx + 3, sy + 2, 10 - i * 2, C.rojo); }
  }
  function banco(g) {
    // el banco de espera: cuatro asientos de plástico naranja soldados, sobre dos patas
    const x = 86, y = 93;
    sombra(g, x + 36, 109, 40, 2);
    for (let i = 0; i < 4; i++) { const cx = x + i * 18; caja(g, cx, y, 17, 7, C.naranja, C.naranjaSh); }
    caja(g, x, y + 6, 72, 6, C.naranja, C.naranjaSh);
    for (const lx of [x + 4, x + 64]) { rect(g, lx - 1, y + 12, 5, 12, L.ink); rect(g, lx, y + 12, 3, 11, C.metal); }
  }
  function cabinaFondo(g) {
    // dentro de la cabina: pared crema, una balda con carpetas grandes y el reloj de Begoña (siempre las 19:07)
    const x0 = 164, x1 = 222;
    rect(g, x0, 36, x1 - x0, 62, C.cabina); rect(g, x0, 36, x1 - x0, 14, C.cabinaSh);
    caja(g, x0 + 5, 52, 20, 18, L.madera, L.maderaSh);
    [C.rojo, '#3a64b0', L.laton, '#3a8a5a', L.papel].forEach((c, i) => rect(g, x0 + 7 + i * 3, 54, 3, 14, c));
    const rx = x1 - 11, ry = 58;
    ellipse(g, rx, ry, 6, 6, L.ink); ellipse(g, rx, ry, 5, 5, L.blanco);
    line(g, rx, ry, rx + 1, ry - 4, L.ink); line(g, rx, ry, rx - 3, ry + 3, L.ink);             // las 19:07
    rect(g, x0 + 4, 82, x1 - x0 - 8, 16, C.cabinaSh);
  }
  function controlling(g) {
    // el despacho acristalado de Controlling: moqueta granate, la coma enmarcada, las torres de contratos y su rótulo
    const x0 = 224, x1 = 274, y0 = 16, yb = 98;
    rect(g, x0, y0, x1 - x0, yb - y0, '#e8e0c8'); rect(g, x0, y0, x1 - x0, 18, '#d4c8a8');
    rect(g, x0 + 2, 93, x1 - x0 - 4, 5, C.moqueta);
    const cx = 251, cy = 33;                                                                   // la coma enmarcada
    caja(g, cx, cy, 18, 20, L.laton, L.latonSh);
    rect(g, cx + 2, cy + 2, 14, 12, L.blanco);
    ellipse(g, cx + 9, cy + 6, 2.6, 2.6, L.ink);
    poly(g, [[cx + 10, cy + 7], [cx + 12, cy + 7], [cx + 11, cy + 10], [cx + 8, cy + 13], [cx + 7, cy + 12], [cx + 9, cy + 9]], L.ink);
    rect(g, cx + 4, cy + 16, 10, 2, L.latonSh);
    // las torres de contratos (LEÍDOS): tres columnas de carpetas de colores
    const cs = [C.rojo, '#3a64b0', L.laton, '#3a8a5a', L.papel];
    [[262, 5, 34], [267, 4, 28], [271, 3, 38]].forEach(([tx, tw, th], k) => {
      rect(g, tx - 1, 98 - th - 1, tw + 2, th + 1, L.ink);
      for (let yy = 98, i = 0; yy > 98 - th; yy -= 4, i++) rect(g, tx, yy - 4, tw, 4, cs[(i + k * 2) % cs.length]);
    });
    // la lámpara de mesa
    rect(g, 234, 62, 2, 14, C.metalSh); polyC(g, [[231, 62], [239, 62], [237, 56], [233, 56]], '#3a8a5a');
    // el marco de aluminio, hasta el techo, y el rótulo esmerilado
    rect(g, x0, y0, x1 - x0, 3, C.metal); rect(g, x0, y0, 3, yb - y0, C.metal); rect(g, x1 - 3, y0, 3, yb - y0, C.metal); vline(g, x1 - 1, y0, yb - y0, L.ink);
    rect(g, x0, 31, x1 - x0, 2, C.metal);
    caja(g, x0 + 3, y0 + 3, x1 - x0 - 6, 14, '#2a5a5a', null);
    kit.micro(g, 'CONTROLLING', (x0 + x1) / 2, y0 + 4, '#d8f4f0', { align: 'center' });
    kit.micro(g, 'Y FINANZAS', (x0 + x1) / 2, y0 + 10, '#d8f4f0', { align: 'center' });
    // la puerta de cristal esmerilado con su tirador
    const dx = 228, dw = 17, dy = 42;
    caja(g, dx - 1, dy - 1, dw + 2, yb - dy + 1, C.cristal, '#9ac4c0');
    rect(g, dx + 3, dy + 6, dw - 6, 1, '#7aa8a4'); rect(g, dx + 3, dy + 9, dw - 10, 1, '#7aa8a4');
    rect(g, dx + dw - 4, 66, 2, 8, C.metalSh);
  }
  function archivador(g) {
    const x = 278, y = 38, w = 42, h = 60;
    sombra(g, x + w / 2, y + h, w / 2 + 2, 2);
    caja(g, x, y, w, h, C.acero, C.aceroSh, { sd: 2 });
    caja(g, x + 1, y + 3, w - 3, 9, L.blanco, null);
    kit.texto(g, 'EJEMPLARES', x + 1, y + 4, w - 3, 7, { color: C.rojo, fuente: 'micro', pad: 0 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      const cx = x + 3 + i * 19, cy = y + 15 + j * 11;
      rect(g, cx, cy, 18, 10, C.aceroSh); rect(g, cx + 1, cy + 1, 16, 8, C.acero);
      rect(g, cx + 6, cy + 3, 6, 2, C.metal); rect(g, cx + 2, cy + 6, 6, 2, L.papel);
    }
  }
  function fondo(g) {
    techo(g, 0, W, { h: 12, c: '#3a4440', moldura: '#5a6460', tubos: [22, 104, 268] });
    pared(g, 0, W, { y: 15, FL, c: C.pared, sh: C.paredSh, zocalo: C.zocalo, zocaloH: 21, rodapie: L.papelSh });
    rect(g, 0, 73, W, 2, C.filete);                                                             // el filete de Administración
    suelo(g, 0, W, { FL, c: C.terrazo, sh: C.terrazoSh, junta: C.junta, paso: 30, vpx: W / 2, vpy: 34, filas: [108, 124] });
    // el despacho de Controlling y el archivo, con su suelo
    poly(g, [[224, FL + 1], [276, FL + 1], [282, 144], [220, 144]], C.moqueta); rect(g, 224, FL + 1, 52, 3, C.moquetaSh);
    poly(g, [[276, FL + 1], [320, FL + 1], [320, 144], [282, 144]], C.archivo);
    // la raya amarilla de espera, ante la ventanilla
    rect(g, 164, 119, 60, 2, '#e8c440');
    pasillo(g); horario(g); dispensador(g); rechazadas(g); triplicado(g); cabinaFondo(g); controlling(g); archivador(g);
    for (const [px0, pw] of [[157, 5], [274, 4]]) { rect(g, px0, 15, pw, FL - 15, C.paredSh); vline(g, px0, 15, FL - 15, L.ink); }
    // Navidad: espumillón pelado sobre la cabina
    espumillon(g, 166, 222, 33, { sag: 2, hueco: 3 });
  }

  // ---------------------------------------------------------------- objetos
  function cabinaFrente(g) {
    const x0 = 164, x1 = 222, top = 36, ctr = 82;
    // el cristal (un velo liso) y el marco de acero
    g.save(); g.globalAlpha = 0.18; rect(g, x0 + 3, top + 15, x1 - x0 - 6, ctr - top - 15, C.cristal); g.restore();
    rect(g, x0 + 8, top + 16, 2, 26, '#ffffff60');
    for (const px0 of [x0, x1 - 4]) { rect(g, px0, top, 4, ctr - top + 16, C.metal); vline(g, px0 + 3, top, ctr - top + 16, L.ink); }
    rect(g, x0, top + 12, x1 - x0, 3, C.metal); hline(g, x0, top + 14, x1 - x0, L.ink);
    caja(g, x0, top, x1 - x0, 12, C.rotulo, null);
    kit.micro(g, 'VENTANILLA', (x0 + x1) >> 1, top + 4, C.rotuloTx, { align: 'center' });
    // el agujerito, a la altura de la boca y a un lado (no le tapa la cara a Begoña)
    ellipse(g, 182, 65, 4, 3, L.ink); ellipse(g, 182, 65, 3, 2, L.laton); ellipse(g, 182, 65, 2, 1, '#2a2a30');
    // el mostrador: repisa clara y frente de acero, con la ranura y su bandeja
    polyC(g, [[x0 - 5, ctr], [x1 + 5, ctr], [x1 + 7, ctr + 5], [x0 - 7, ctr + 5]], L.papel);
    caja(g, x0 - 4, ctr + 5, x1 - x0 + 8, 14, C.metal, C.metalSh, { sd: 2 });
    rect(g, 181, ctr + 7, 24, 3, L.ink); rect(g, 182, ctr + 10, 22, 2, L.laton);
  }
  function sellos(g, x, y) {
    caja(g, x, y + 7, 21, 4, L.negro, null); rect(g, x + 1, y + 7, 19, 1, C.rojo);
    for (let i = 0; i < 3; i++) {
      const sx = x + 1 + i * 7;
      caja(g, sx, y + 2, 5, 6, L.madera, null); caja(g, sx + 1, y - 1, 3, 4, L.maderaHi, null);
      rect(g, sx + 1, y + 6, 3, 1, ['#3a64b0', '#3a8a5a', C.rojo][i]);
    }
  }
  function tazas(g, x, y) {
    for (let i = 0; i < 3; i++) { const tx = x + 1 + i * 7; caja(g, tx, y + 3, 6, 7, [L.blanco, L.laton, '#5a90d8'][i], null); rect(g, tx + 1, y + 4, 4, 1, L.maderaSh); }
    line(g, x + 3, y + 3, x + 2, y - 1, C.rojo); line(g, x + 10, y + 3, x + 11, y, '#3a64b0');
  }
  function sobre(g) {
    const x = 160, y = 79;
    caja(g, x, y, 11, 6, L.blanco, L.papelSh);
    line(g, x + 1, y + 1, x + 5, y + 3, L.papelSh); line(g, x + 9, y + 1, x + 5, y + 3, L.papelSh);
    for (let k = 0; k < 3; k++) vline(g, x + 5 + k, y + 3, 2, L.ink);                          // el código
    vline(g, x + 2, y, 6, C.rojo);
  }
  function roscon(g) {
    const x = 215, y = 78, w = 12, h = 6;
    caja(g, x, y, w, h, '#f6eedc', L.papelSh);
    rect(g, x + 2, y + 2, w - 5, 2, '#d49a48');
    for (let i = 0; i < 3; i++) px(g, x + 2 + i * 3, y + 1, C.rojo);                          // los tres sellos
    vline(g, x + w - 3, y, h, C.rojo);
  }
  function mesaEvaristo(g) {
    const x = 238, y = 91, w = 30;
    sombra(g, x + w / 2, y + 9, w / 2 + 4, 2);
    for (const lx of [x + 2, x + w - 5]) rect(g, lx, y + 5, 3, 5, L.maderaSh);
    polyC(g, [[x + 2, y], [x + w - 2, y], [x + w + 1, y + 6], [x - 1, y + 6]], L.maderaHi);
    // el contrato con la cláusula subrayada y la lupa encima
    rect(g, x + 4, y + 1, 13, 3, L.blanco); hline(g, x + 5, y + 2, 7, C.rojo);
    line(g, x + 25, y - 2, x + 29, y + 3, L.madera, 2);
    ellipse(g, x + 23, y - 5, 5, 5, L.ink); ellipse(g, x + 23, y - 5, 4, 4, L.laton); ellipse(g, x + 23, y - 5, 3, 3, '#dcecf4');
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    mostrador_ventanilla: { ...Lo.mostrador_ventanilla, draw: (g) => cabinaFrente(g) },
    sobre_cesta: { ...Lo.sobre_cesta, draw: (g) => sobre(g) },
    roscon_begona: { ...Lo.roscon_begona, draw: (g) => roscon(g) },
    sellos: { ...Lo.sellos, draw: (g) => sellos(g, 168, 73) },
    tazas_begona: { ...Lo.tazas_begona, draw: (g) => tazas(g, 203, 73) },
    banco_espera: { ...Lo.banco_espera, draw: (g) => banco(g) },
    mesa_evaristo: { ...Lo.mesa_evaristo, draw: (g) => mesaEvaristo(g) },
  };
  void BENCH_ZY;
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    foreground() {},
    animate(g, view, t) {
      // el fluorescente enfermo sobre la ventanilla, y el 0 del dispensador que parpadea
      const on = (Math.sin(t / 90) + Math.sin(t / 223) + Math.sin(t / 51)) > -2.2;
      g.fillStyle = L.ink; g.fillRect(185, 1, 42, 7);
      g.fillStyle = on ? '#f4f8e8' : '#6a6c74'; g.fillRect(186, 2, 40, 5);
      if ((t % 1600) < 800) { g.fillStyle = '#ff6a5a'; g.fillRect(51, 69, 2, 1); }
    },
  };
}
void cartel;
