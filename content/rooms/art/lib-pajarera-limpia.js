// ARTE de los Despachos (`pajarera`). Misma geometría, mismos hotspots,
// walkboxes, entradas, estados y posiciones que pajarera.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: paneles de NOGAL con el junquillo de LATÓN (el color de Despachos), parqué de miel con juntas largas
//     (el único patrón), dos alfombras lisas (azul bajo el sofá, roja bajo la mesa grande); acentos: el verde del
//     Titulator, el rojo de «RESERVADO» y de la pantallita de la Sala, los pósits;
//   · cada cosa que un «Mirar» describe sigue ahí: el cristal de la Redacción con su puerta y la persiana a media altura,
//     la pared de pósits de cuatro colores, la matriz 2×2 (IDEAL, CARO, BARATO, PRESCINDIBLE, el VACANTE y, según la noche,
//     el de RAMÍREZ), el pósit azul de Evaristo, el sofá blanco, el Titulator en su atril (titulares, AYÚDAME, atril vacío),
//     la mesa grande con «RESERVADO» y el informe en blanco, el perchero vacío, la mesa de Gervasio con sus tres móviles y
//     el monitor, la puerta de la Sala (abierta con su cuña / cerrada) y su pantallita, la hoja de reservas (y el folio de
//     Íñigo); el ventanal a la ciudad, con lluvia;
//   · Navidad: el espumillón pelado, la bola y la caja del roscón sobre la mesa grande;
//   · fuera el atrezo mudo: la butaca de primer plano y el ficus de la esquina, el cuenco de caramelos, el tótem del
//     pasillo, la lámpara con su cono y los halos.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, techo, pared, suelo, ventana, espumillon, bola, rosconCaja, placaSala, umbral } from './lib-limpio.js';

const C = {
  nogal: '#6a4630', nogalSh: '#4e321f', friso: '#3e2818', laton: '#d8a040', latonSh: '#9a6e1e',
  parquet: '#b07a48', parquetSh: '#8a5a32', junta: '#7a4e2a',
  alfAzul: '#2c4a8a', alfRojo: '#a82a2a', alfBorde: '#d8a040',
  hall: '#5a6072', hallSuelo: '#7a7c86', cristal: '#c8e8ec',
  sofa: '#f4f2ea', sofaSh: '#c8c4b4', corcho: '#f6f4ee',
  lcd: '#0c1a10', verde: '#b6ff4d', rojoLcd: '#ff4a3a',
  postit: { y: '#f8e040', b: '#5ab0f0', g: '#7ad060', p: '#f080b0' },
  salaPared: '#3a6a52', salaSelva: '#24502e', salaSuelo: '#2a4a3e',
};

export function pajareraLimpia(art, G) {
  const { W, FL, TITULARES, salaCerrada } = G;

  // ---------------------------------------------------------------- fondo
  function vistaRedaccion(g, x, y, w, h) {
    // al otro lado del cristal, el vestíbulo de planta de la Redacción: pared gris azulada, zócalo y linóleo claro
    rect(g, x, y, w, h, C.hall);
    rect(g, x, FL - 19, w, 6, '#8a8c96'); rect(g, x, FL - 13, w, 13, C.hallSuelo);
    poly(g, [[x + 12, FL - 13], [x + 30, FL - 13], [x + 32, FL - 7], [x + 10, FL - 7]], C.latonSh);   // la lengua de latón
    rect(g, x + 30, FL - 18, 7, 6, '#6a4a34'); ellipse(g, x + 33, FL - 26, 5, 7, '#2e6a3a');           // el ficus del pasillo
  }
  function cristal(g) {
    vistaRedaccion(g, 0, 12, 42, FL - 12);
    // la persiana a media altura (desde 2015): lamas lisas
    rect(g, 0, 14, 39, 26, '#e8e0c8');
    for (let yy = 16; yy < 40; yy += 3) hline(g, 0, yy, 39, '#b8ae94');
    hline(g, 0, 40, 39, L.ink); vline(g, 30, 40, 6, '#b8ae94');
    rect(g, 39, 12, 3, FL - 12, '#9a9ca4'); vline(g, 41, 12, FL - 12, L.ink);
    // la puerta de cristal (salida): marco de acero, el pasillo detrás, banda esmerilada y tirador de latón
    const x = 6, y = 42, w = 30, h = FL - 42;
    rect(g, x - 3, y - 3, w + 6, h + 3, L.ink); rect(g, x - 2, y - 2, w + 4, h + 2, '#9a9ca4');
    vistaRedaccion(g, x, y, w, h);
    rect(g, x, 74, w, 6, C.cristal); hline(g, x, 74, w, '#ffffff');
    caja(g, x + 23, 56, 3, 12, C.laton, C.latonSh);
    umbral(g, 4, FL + 1, 34, 5, kit.PLANTA['1'].c);
    placaSala(g, 2, 1, 'pecera', { flecha: '<' });
  }
  function ventanal(g) {
    const x = 168, y = 18, w = 52, h = 40;
    rect(g, x - 4, y - 4, w + 8, h + 8, C.laton); rect(g, x - 3, y - 3, w + 6, h + 6, C.friso);
    ventana(g, x, y, w, h, { marco: '#5a3c28' });
    rect(g, x - 5, y + h + 3, w + 10, 2, C.laton); hline(g, x - 5, y + h + 5, w + 10, L.ink);
  }
  function postits(g) {
    const x = 46, y = 24, w = 42, h = 42;
    caja(g, x - 1, y - 1, w + 2, h + 2, C.corcho, '#c8c4b4', { sd: 2 });
    const cols = [C.postit.b, C.postit.y, C.postit.b, C.postit.g, C.postit.b, C.postit.p];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const px0 = x + 2 + c * 8, py0 = y + 2 + r * 8, col = cols[(r * 5 + c * 3 + (r & c)) % cols.length];
      rect(g, px0, py0, 6, 6, col); hline(g, px0, py0 + 5, 6, '#00000030');
    }
    rect(g, x + 30, y + h + 2, 6, 6, C.postit.p);                                                   // uno, cayéndose
  }
  function matriz(g) {
    const x = 92, y = 18, w = 60, h = 40;
    caja(g, x - 2, y - 2, w + 4, h + 4, L.blanco, L.papelSh, { sd: 2 });
    rect(g, x + 12, y + h + 2, 36, 2, '#9a9ca4');
    vline(g, x + 31, y + 2, h - 10, L.ink); hline(g, x + 6, y + 18, w - 8, L.ink);
    kit.micro(g, 'COSTE', x + 31, y + h - 6, '#2c4a8a', { align: 'center' });
    ['D', 'I', 'S', 'P'].forEach((c, i) => kit.micro(g, c, x + 1, y + 5 + i * 6, '#2c4a8a'));
    kit.micro(g, 'IDEAL', x + 6, y + 2, L.ink);
    kit.micro(g, 'CARO', x + 35, y + 2, '#6a6c74');
    kit.micro(g, 'BARATO', x + 6, y + 21, '#6a6c74');
    kit.micro(g, 'PRESC.', x + 35, y + 21, L.rojo);
    rect(g, x + 5, y + 8, 25, 8, C.postit.p); kit.micro(g, 'VACANTE', x + 18, y + 10, L.rojoSh, { align: 'center' });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) hline(g, x + 36 + i * 5, y + 28 + j * 3, 3, L.texto);   // la plantilla
  }
  function sofa(g) {
    const x = 62, y = 74, w = 58;
    sombra(g, x + w / 2, 101, w / 2 + 4, 2);
    caja(g, x + 3, y, w - 6, 15, C.sofa, C.sofaSh);                                                 // respaldo
    caja(g, x + 5, y + 13, w - 10, 10, C.sofa, C.sofaSh);                                           // asientos
    vline(g, x + w / 2, y + 14, 8, C.sofaSh);
    for (const ax of [x, x + w - 8]) caja(g, ax, y + 6, 8, 18, C.sofa, C.sofaSh);                    // brazos
    for (const lx of [x + 3, x + w - 5]) rect(g, lx, y + 24, 2, 3, L.ink);
    caja(g, x + 43, y + 6, 8, 7, C.laton, C.latonSh);                                               // cojín con monograma
  }
  function atril(g) {
    const x = 140;
    sombra(g, x, 100, 12, 2);
    rect(g, x - 2, 78, 5, 20, L.ink); rect(g, x - 1, 78, 3, 19, '#9a9ca4');
    caja(g, x - 9, 96, 19, 3, '#9a9ca4', '#6a6c74');
  }
  function mesaDireccion(g) {
    const x = 164, y = 74, w = 66;
    sombra(g, x + w / 2, 101, w / 2 + 6, 3);
    polyC(g, [[x + 3, y], [x + w - 3, y], [x + w, y + 8], [x, y + 8]], L.maderaHi);
    caja(g, x, y + 8, w, 19, L.madera, L.maderaSh, { sd: 2 });
    rect(g, x + 6, y + 12, w - 12, 10, L.maderaSh); rect(g, x + 7, y + 13, w - 14, 8, L.madera);
    for (const lx of [x + 2, x + w - 5]) rect(g, lx, y + 26, 3, 3, L.ink);
    // el cartelito «RESERVADO» (de restaurante) y el informe en blanco («Lo que quiere el Lector Medio»)
    const cx = x + 10, cy = y - 9;
    polyC(g, [[cx, cy + 10], [cx + 2, cy], [cx + 42, cy], [cx + 44, cy + 10]], L.blanco);
    kit.texto(g, 'RESERVADO', cx + 2, cy + 1, 40, 8, { color: L.rojo, fuente: 'micro' });
    caja(g, x + 48, y + 1, 15, 6, L.blanco, L.papelSh); rect(g, x + 50, y + 2, 7, 1, '#2c4a8a');
    rosconCaja(g, x + 30, y - 3, { w: 14, h: 6 });                                                   // [N2] el roscón de Despachos
  }
  function perchero(g) {
    const x = 240;
    sombra(g, x, 99, 9, 2);
    rect(g, x - 2, 33, 5, 64, L.ink); rect(g, x - 1, 34, 3, 62, C.laton); vline(g, x + 1, 34, 62, C.latonSh);
    ellipse(g, x, 33, 3, 2, C.laton);
    for (const [dx, dy] of [[-7, 38], [7, 38], [-6, 46], [6, 46]]) { line(g, x, dy + 3, x + dx, dy, C.latonSh, 2); }
    polyC(g, [[x - 9, 99], [x + 9, 99], [x + 3, 93], [x - 3, 93]], C.laton);
  }
  function puertaSala(g) {
    const x = 290, y = 38, w = 26, h = FL - y;
    rect(g, x - 4, y - 4, w + 8, h + 4, L.ink); rect(g, x - 3, y - 3, w + 6, h + 3, C.laton); rect(g, x + w + 1, y - 3, 2, h + 3, C.latonSh);
    rect(g, 286, 21, 34, 15, L.ink);
    placaSala(g, W - 2 - kit.placaSalaW('sala_amazonas', { flecha: '>' }), 1, 'sala_amazonas', { flecha: '>' });
    umbral(g, x - 2, FL + 1, w + 4, 5, kit.DEPTO.direccion.c);
  }
  function fondo(g) {
    techo(g, 0, W, { h: 9, c: '#241812', moldura: C.laton });
    pared(g, 42, W - 42, { y: 12, FL, c: C.nogal, sh: C.nogalSh, zocalo: C.friso, zocaloH: 28, moldura: C.laton, rodapie: C.friso });
    for (let x = 64; x < W; x += 44) vline(g, x, 15, FL - 44, C.nogalSh);                         // los paneles
    suelo(g, 0, W, { FL, c: C.parquet, sh: C.parquetSh, junta: C.junta, paso: 34, filas: [112, 128] });
    // las dos alfombras, lisas, con su ribete de latón
    poly(g, [[55, 100], [127, 100], [135, 119], [47, 119]], C.alfBorde); poly(g, [[58, 102], [124, 102], [131, 117], [51, 117]], C.alfAzul);
    poly(g, [[157, 100], [239, 100], [257, 125], [139, 125]], C.alfBorde); poly(g, [[160, 102], [236, 102], [252, 123], [144, 123]], C.alfRojo);
    cristal(g); postits(g); matriz(g); ventanal(g); atril(g); sofa(g); mesaDireccion(g); perchero(g); puertaSala(g);
    // la lámpara de latón sobre la mesa grande, lisa
    vline(g, 197, 9, 16, C.latonSh);
    polyC(g, [[189, 32], [205, 32], [201, 25], [193, 25]], C.laton); hline(g, 191, 33, 12, '#fff4c8');
    // Navidad: espumillón pelado sobre el ventanal y una bola en el perchero (el roscón va en la mesa grande)
    espumillon(g, 168, 214, 13, { sag: 3 });
    bola(g, 247, 38, '#3a7ad0', 3);
  }

  // ---------------------------------------------------------------- objetos
  function laptop(g, lineas, color, glitch) {
    const x = 122, y = 57, w = 38, h = 24;
    polyC(g, [[x + 5, y + h + 2], [x + w - 5, y + h + 2], [x + w - 9, y + h + 6], [x + 9, y + h + 6]], '#9a9ca4');   // la bandeja del atril
    caja(g, x, y, w, h, '#c8cad2', '#8a8c94');
    rect(g, x + 2, y + 2, w - 5, h - 5, glitch ? '#300606' : C.lcd);
    if (lineas) lineas.forEach((l, i) => kit.micro(g, l, x + 2 + ((w - 5) >> 1), y + 3 + i * 6, color, { align: 'center', registrar: false }));
    rect(g, x + w - 9, y + h + 1, 5, 4, L.laton); px(g, x + w - 8, y + h + 2, L.ink); px(g, x + w - 6, y + h + 2, L.ink);   // la pegatina sonriente
  }
  function titulator(g, view, t) {
    if (view.flag('acto_3_iniciado')) {           // se lo han llevado a la Sala: el atril vacío y el cable que se va
      const x = 124, y = 81;
      polyC(g, [[x + 7, y + 2], [x + 27, y + 2], [x + 23, y + 7], [x + 11, y + 7]], '#9a9ca4');
      line(g, x + 17, y + 6, x + 40, y + 18, L.ink, 2);
      return;
    }
    if (view.flag('vio_armario_27') && !view.flag('ruben_encontrado') && (t % 15000) > 12400) { laptop(g, ['AYÚDAME', 'ARMARIO', '27'], C.rojoLcd, true); return; }
    const k = Math.floor(t / 2600) % TITULARES.length;
    const glitch = (Math.floor(t / 7000) % 5) === 4 && (t % 7000) < 400;
    laptop(g, glitch ? null : TITULARES[k], C.verde, glitch);
  }
  function hojaSala(g, v) {
    const x = 290, y = 38, w = 26, h = FL - y;
    if (salaCerrada(v)) {
      // cerrada: hoja de madera con su cristal (se adivina la gente de dentro) y el pomo de latón
      rect(g, x, y, w, h, L.madera); rect(g, x + w - 3, y, 3, h, L.maderaSh);
      caja(g, x + 4, y + 5, w - 8, 24, C.salaPared, null);
      rect(g, x + 10, y + 16, 6, 6, '#24302c'); rect(g, x + 9, y + 22, 8, 7, '#24302c');
      rect(g, x + 4, y + 34, w - 9, 18, L.maderaSh); rect(g, x + 5, y + 35, w - 11, 16, L.madera);
      caja(g, x + 2, y + 30, 3, 4, C.laton, null);
      return;
    }
    // abierta: por el hueco, la Sala Amazonas (pared verde oscura, la selva del friso, una esquina de mesa con botellín)
    rect(g, x, y, w, h, C.salaPared); rect(g, x, y + 28, w, h - 38, C.salaSelva); rect(g, x, FL - 10, w, 10, C.salaSuelo);
    hline(g, x, y + 27, w, L.maderaHi);
    rect(g, x + 8, y + 40, w - 8, 4, L.madera); rect(g, x + 10, y + 44, 2, h - 50, L.maderaSh);
    rect(g, x + 14, y + 35, 2, 5, '#3aa0a0');
    rect(g, x, y, 5, h, L.madera); vline(g, x + 4, y, h, L.ink); rect(g, x + 3, y + 30, 2, 4, C.laton);   // la hoja, de canto
    polyC(g, [[x, FL + 1], [x + 8, FL + 1], [x + 8, FL + 4], [x - 1, FL + 4]], L.maderaHi);                  // la cuña
  }
  function puertaSalaObj(g, view, t) {
    hojaSala(g, view);
    const a3 = !!view.flag('acto_3_iniciado'), libre = !!view.flag('reunion_terminada') && !a3;
    const x = 288, y = 23, w = 30, h = 11;
    rect(g, x, y, w, h, libre ? '#0c2a14' : '#3a0808');
    const c1 = libre ? '#7cf08a' : '#ff5a48', c2 = libre ? '#7cf08a' : '#ffb0a0';
    if (libre) kit.micro(g, 'LIBRE', x + (w >> 1), y + 3, c1, { align: 'center' });
    else if (a3) { kit.micro(g, 'OCUPADO', x + (w >> 1), y, c1, { align: 'center' }); kit.micro(g, '2031', x + (w >> 1), y + 6, c2, { align: 'center' }); }
    else { kit.micro(g, 'REUNIÓN', x + (w >> 1), y + 1, c1, { align: 'center' }); kit.micro(g, 'EN CURSO', x + (w >> 1), y + 6, c2, { align: 'center' }); }
    if ((Math.floor(t / 600) & 1) === 0) px(g, x + 1, y + 1, libre ? '#7cf08a' : '#ff3a30');
  }
  function hoja(g, view) {
    const x = 271, y = 40;
    caja(g, x, y, 14, 20, L.blanco, L.papelSh); rect(g, x + 1, y + 1, 12, 3, '#9a9ca4');
    for (let ly = y + 6; ly < y + 18; ly += 3) { hline(g, x + 2, ly, 9, L.texto); hline(g, x + 2, ly, 4, L.rojo); }
    rect(g, x + 8, y + 10, 5, 5, C.postit.y); rect(g, x - 1, y + 14, 5, 5, C.postit.p);
    if (view.flag('acto_3_iniciado')) {
      caja(g, x - 3, y + 2, 20, 17, '#ffffff', L.papelSh);
      kit.micro(g, 'ÍÑIGO', x + 7, y + 5, L.rojo, { align: 'center' });
      kit.micro(g, '2031', x + 7, y + 12, L.ink, { align: 'center' });
    }
  }
  function mesaGervasio(g) {
    const x = 248, y = 80, w = 38;
    sombra(g, x + w / 2, 101, w / 2 + 4, 2);
    polyC(g, [[x + 2, y], [x + w - 2, y], [x + w, y + 6], [x, y + 6]], L.maderaHi);
    caja(g, x, y + 6, w, 15, L.madera, L.maderaSh, { sd: 2 });
    for (let i = 0; i < 3; i++) { rect(g, x + 21, y + 8 + i * 4, 14, 3, L.maderaSh); rect(g, x + 26, y + 9 + i * 4, 4, 1, C.laton); }
    // el monitor con la sesión abierta, a su derecha (no le tapa la cara), y los tres móviles cargando
    caja(g, x + 22, y - 19, 18, 15, L.negro, null); rect(g, x + 24, y - 17, 14, 11, '#e8ecf4'); rect(g, x + 24, y - 17, 14, 2, '#3a7ad0');
    for (let i = 0; i < 3; i++) hline(g, x + 25, y - 13 + i * 2, 10 - (i % 2) * 3, L.texto);
    rect(g, x + 30, y - 4, 2, 4, L.negro);
    for (let i = 0; i < 3; i++) { const mx = x + 3 + i * 5; caja(g, mx, y - 7, 4, 7, L.negro, null); px(g, mx + 1, y - 5, ['#7cf08a', L.laton, L.rojo][i]); }
  }
  function matrizRamirez(g, view) {
    const x = 92, y = 18;
    if (view.flag('casilla_firma')) {       // [P11] el VACANTE, pasado a «Prescindible»: en «Ideal» queda el hueco
      rect(g, x + 5, y + 8, 26, 8, L.blanco); vline(g, x + 31, y + 8, 8, L.ink);
      rect(g, x + 34, y + 25, 22, 8, C.postit.p);
      kit.micro(g, 'VACANTE', x + 45, y + 27, L.rojoSh, { align: 'center' });
    }
    if (!view.flag('chaqueta_en_lector')) return;
    rect(g, x + 3, y + 15, 28, 7, '#d8c49a');                                                       // el pósit BEIGE
    kit.micro(g, 'RAMÍREZ', x + 17, y + 16, L.maderaSh, { align: 'center' });
  }
  function positEvaristo(g) {
    const x = 154, y = 44;
    caja(g, x, y, 12, 11, C.postit.b, '#3a8ad0');
    kit.micro(g, 'EV', x + 2, y + 2, L.ink);
    hline(g, x + 2, y + 8, 7, L.ink);
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    matriz_2x2: { ...Lo.matriz_2x2, draw: matrizRamirez },
    posit_evaristo: { ...Lo.posit_evaristo, draw: positEvaristo },
    pantalla_titulator: { ...Lo.pantalla_titulator, sprites: { default: titulator, ayudame: (g) => laptop(g, ['AYÚDAME', 'ARMARIO', '27'], C.rojoLcd, true) } },
    mesa_direccion: { ...Lo.mesa_direccion, draw: (g) => mesaDireccion(g) },
    ordenador_gervasio: { ...Lo.ordenador_gervasio, draw: (g) => mesaGervasio(g) },
    hoja_reservas: { ...Lo.hoja_reservas, draw: hoja },
    puerta_sala: { ...Lo.puerta_sala, draw: puertaSalaObj },
  };
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    foreground() {},
    animate(g, view, t) {
      // la lluvia en el ventanal: tres gotas que bajan
      const T = t || 0;
      for (let i = 0; i < 4; i++) { const yy = 20 + ((T / 30 + i * 11) % 36); g.fillStyle = '#8ec4ff'; g.fillRect(172 + i * 13, Math.floor(yy), 1, 3); }
    },
  };
}
