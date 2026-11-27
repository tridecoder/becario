// ARTE del Vending (`office`). Misma geometría, mismos hotspots, walkboxes,
// entradas, estados y posiciones que office.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: pared AMARILLO PÁLIDO (el filete del Vending), azulejo blanco con la junta grande (el único patrón),
//     linóleo marrón; acentos: el rojo de la máquina de vending, el verde del LCD de Gertrudis y el azul de la fuente;
//   · cada cosa que un «Mirar» describe sigue ahí (el cartel de la nevera, la bolsa de pipas, el hilo «RE:», la porra,
//     la hoja de firmas, la cola de nueve tuppers ante el microondas, las tazas con la del moho, el cartel del cortado,
//     la mesa alta «sin taburetes», la fuente que gotea y su cartel de suelo mojado, el espumillón y la bola);
//   · fuera el atrezo mudo: el taburete (el «Mirar» de la mesa dice que no hay), la papelera, el cubo de la fregona,
//     las papeleras de reciclaje, las migas del suelo, las manchas de grasa y el halo del fluorescente.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, techo, pared, suelo, espumillon, bola, placaSala, umbral } from './lib-limpio.js';

const C = {
  pared: '#e6d88c', paredSh: '#ccbc6c', azulejo: '#f4f2e8', junta: '#c4c0ac', cenefa: '#3a8a5a',
  suelo: '#a8845a', sueloSh: '#8a6a44', junta2: '#7a5c3a',
  rojo: '#c82c34', rojoSh: '#8a1a22', cristal: '#24303e', amarillo: '#f4d040',
  lcd: '#0a1a0c', verde: '#39ff14', corcho: '#c8945a', corchoSh: '#a87440',
  azul: '#3a7ad0', azulHi: '#8ac0f4', blanco: '#fbf8ee', blancoSh: '#d4d0c0', gris: '#9a9ca4', grisSh: '#6a6c74',
  hall: '#4c5260', hallSuelo: '#62646c', piedra: '#a4a6ae', piedraSh: '#7a7c84',
};

export function officeLimpia(art, G) {
  const { W, FL, VENDING, GER_AT, MESA } = G;

  function fondo(g) {
    techo(g, 0, W, { h: 9, c: '#2a2a30', moldura: '#5a5a60', tubos: [36, 260] });
    pared(g, 0, W, { y: 12, FL, c: C.pared, sh: C.paredSh, rodapie: C.sueloSh });
    // azulejo hasta media altura: el único patrón de la sala (junta cada 8 px)
    rect(g, 0, 56, W, 3, C.cenefa); hline(g, 0, 56, W, L.ink);
    rect(g, 0, 59, W, FL - 62, C.azulejo);
    for (let x = 0; x < W; x += 8) vline(g, x, 59, FL - 62, C.junta);
    for (let y = 59; y < FL - 3; y += 8) hline(g, 0, y, W, C.junta);
    suelo(g, 0, W, { FL, c: C.suelo, sh: C.sueloSh, junta: C.junta2, paso: 48, filas: [116] });   // linóleo en piezas grandes
    // la goma del café, bajo Gertrudis: un plano oscuro con su canto
    poly(g, [[134, FL + 1], [196, FL + 1], [204, 144], [126, 144]], '#4a443c'); line(g, 134, FL + 1, 126, 143, '#7a6e5a'); line(g, 196, FL + 1, 204, 143, '#7a6e5a');
    arco(g); nevera(g); vending(g);
    for (const px0 of [131, 193]) { rect(g, px0, 12, 6, FL - 12, C.paredSh); vline(g, px0, 12, FL - 12, L.ink); vline(g, px0 + 5, 12, FL - 12, L.ink); }
    panelLed(g); tablon(g); encimera(g); fuente(g);
    // la alfombrilla de goma bajo Gertrudis y su charquito de café
    poly(g, [[140, FL + 2], [190, FL + 2], [196, FL + 10], [134, FL + 10]], '#2a2628');
    ellipse(g, 176, FL + 7, 5, 2, '#5a3a20');
    // Navidad ([N1]): espumillón pelado sobre la nevera, otro rojo sobre el tablón y una bola
    espumillon(g, 88, 128, 13, { sag: 4 });
    espumillon(g, 200, 252, 13, { sag: 5, c: '#e0403a', sh: '#9a2020' });
    bola(g, 271, 9, L.laton, 3);
  }
  function arco(g) {
    // el ARCO ABIERTO a la Redacción (sin hoja): jambas de piedra y, al otro lado, el vestíbulo de planta en dos planos
    const x = 6, y = 36, w = 32, r = 9, h = FL - y;
    rect(g, x - 5, y - 5, w + 10, h + 5, L.ink);
    rect(g, x - 4, y - 4, w + 8, h + 4, C.piedra); rect(g, x + w, y - 4, 4, h + 4, C.piedraSh);
    rect(g, x, y + r, w, h - r, C.hall); ellipse(g, x + w / 2, y + r, w / 2, r, C.hall);
    rect(g, x, FL - 18, w, 6, '#7a7c84'); rect(g, x, FL - 12, w, 12, C.hallSuelo); hline(g, x, FL - 12, w, L.ink);
    poly(g, [[x + 10, FL - 12], [x + w - 10, FL - 12], [x + w - 8, FL - 6], [x + 8, FL - 6]], '#a08a30');   // la lengua amarilla
    rect(g, x + w - 10, FL - 16, 6, 5, '#6a4a34'); for (const [dx, dy] of [[-2, -26], [3, -22], [-3, -18], [2, -14]]) ellipse(g, x + w - 7 + dx, FL - 4 + dy, 3, 2, '#2e6a3a');   // el ficus del pasillo
    placaSala(g, 4, 11, 'pecera', { flecha: '<' });
    umbral(g, x - 2, FL + 1, w + 4, 6, kit.DEPTO.redaccion.c, { chevron: true });
  }
  function nevera(g) {
    const x = 44, y = 32, w = 40, h = FL - 32;
    caja(g, x, y, w, h, C.blanco, C.blancoSh, { sd: 3 });
    hline(g, x + 1, y + 22, w - 2, C.blancoSh);
    rect(g, x + w - 8, y + 4, 2, 14, C.gris); rect(g, x + w - 8, y + 27, 2, 20, C.gris);
    caja(g, x + 1, y + 5, 38, 21, '#f4e48c', '#d8c460');                                   // «ETIQUETAD VUESTROS TUPPERS»
    kit.micro(g, 'ETIQUETAD', x + 2, y + 7, C.rojo); kit.micro(g, 'VUESTROS', x + 2, y + 13, C.rojo); kit.micro(g, 'TUPPERS', x + 2, y + 19, C.rojo);
    for (const [mx, my, c] of [[8, 30, C.rojo], [18, 33, C.azul], [26, 29, C.amarillo], [12, 41, '#3aa060']]) { rect(g, x + mx, y + my, 4, 4, L.ink); rect(g, x + mx + 1, y + my + 1, 2, 2, c); }
    caja(g, x + 4, y + 52, 26, 7, C.blanco, null); kit.micro(g, 'RAMÍREZ', x + 6, y + 53, C.rojo);
  }
  function vending(g) {
    // la máquina de vending (la que da nombre a la sala), roja; dentro, una sola bolsa de pipas que no acaba de caer
    const { x, y, w, h } = VENDING;
    caja(g, x, y, w, h, C.rojo, C.rojoSh, { sd: 3 });
    rect(g, x + 2, y + 2, w - 5, 7, L.ink); kit.micro(g, 'VENDING', x + 3, y + 3, '#ffd060');
    const gx = x + 3, gy = y + 11, gw = 26, gh = 44;
    caja(g, gx - 1, gy - 1, gw + 2, gh + 2, C.cristal, null);
    for (let r = 0; r < 4; r++) { const by = gy + 10 + r * 11; rect(g, gx, by, gw, 2, C.grisSh); }
    rect(g, gx + 19, gy + 12, 7, 9, L.ink); rect(g, gx + 20, gy + 13, 5, 7, C.amarillo); rect(g, gx + 20, gy + 13, 5, 2, C.rojoSh);   // la bolsa de pipas
    const p0 = x + w - 11;
    caja(g, p0, gy, 9, 18, C.gris, C.grisSh); rect(g, p0 + 2, gy + 2, 5, 3, '#0c1810');
    rect(g, p0 + 3, gy + 22, 3, 6, L.ink);
    caja(g, x + 3, y + h - 14, w - 6, 9, L.negro, null);
    caja(g, p0 - 1, gy + 31, 10, 8, C.amarillo, null); kit.micro(g, 'NO', p0 + 1, gy + 33, C.rojo, { registrar: false });
  }
  function panelLed(g) {
    const x = 138, y = 12, w = 54, h = 17;
    vline(g, x + 6, 1, y - 1, C.grisSh); vline(g, x + w - 7, 1, y - 1, C.grisSh);
    caja(g, x, y, w, h, C.lcd, null);
    kit.texto(g, 'PRECALENTANDO RENCOR', x + 1, y + 2, w - 2, h - 3, { color: C.verde, fuente: 'micro', pad: 0 });
  }
  function tablon(g) {
    // corcho liso con su marco, el hilo del yogur debajo y, encima, la tira larguísima de «RE: RE: RE: Felices fiestas»
    const x = 201, y = 20, w = 36, h = 28;
    caja(g, x - 2, y - 2, w + 4, h + 4, C.corcho, C.corchoSh);
    rect(g, x - 1, y - 1, w + 2, 1, L.madera); rect(g, x - 2, y - 2, w + 4, 1, L.ink);
    caja(g, x + 1, y + 1, 9, h - 1, C.blanco, null);                                         // el hilo del yogur
    for (let ly = y + 4; ly < y + h - 2; ly += 3) hline(g, x + 3, ly, 5, L.texto);
    const fx = x + 6, fy = y - 1, fl = h + 18;                                               // el de Felices fiestas, hasta el zócalo
    caja(g, fx, fy, 11, fl, C.blanco, C.blancoSh);
    rect(g, fx + 1, fy + 1, 9, 6, C.rojo); kit.micro(g, 'RE', fx + 2, fy + 1, C.blanco);
    for (let ly = fy + 9; ly < fy + fl - 2; ly += 3) hline(g, fx + 2, ly, 6 - (ly % 2), L.texto);
    px(g, fx + 5, fy, '#3aa060');
    caja(g, 217, 23, 22, 18, C.blanco, C.blancoSh); kit.micro(g, 'PORRA', 219, 25, L.ink);   // la porra del garaje
    for (let ly = 32; ly < 39; ly += 3) { hline(g, 220, ly, 6, C.azul); hline(g, 228, ly, 6, C.azul); }
    caja(g, 241, 24, 14, 19, C.blanco, C.blancoSh); kit.micro(g, 'PRL', 243, 26, L.ink);     // la hoja de firmas
    rect(g, 246, 21, 3, 3, C.grisSh);
    hline(g, 243, 33, 6, '#3a8a46');                                                         // la única firma
  }
  function encimera(g) {
    const x = 199, y = 72, w = 79;
    caja(g, x, y + 4, w, FL - y - 4, L.madera, L.maderaSh, { sd: 2 });
    for (let i = 0; i < 4; i++) { const dx = x + 2 + i * 19; rect(g, dx, y + 8, 17, 1, L.maderaSh); vline(g, dx, y + 8, 14, L.maderaSh); rect(g, dx + 7, y + 13, 3, 1, C.gris); }
    caja(g, x - 2, y, w + 4, 5, C.blancoSh, '#a8a490');
    // el cartel del cortado, a mano en un cartón
    caja(g, 219, 79, 55, 12, '#e8c888', '#c8a868');
    kit.micro(g, 'EL CORTADO', 222, 80, L.ink); kit.micro(g, 'SUBE A 1,20 €', 222, 85, C.rojo);
    // el microondas, con el plato que gira vacío
    const mx = 229, my = 50, mw = 27, mh = 22;
    caja(g, mx, my, mw, mh, C.gris, C.grisSh, { sd: 2 });
    rect(g, mx + 2, my + 2, 16, 17, L.ink); rect(g, mx + 3, my + 3, 14, 15, '#2a3040'); ellipse(g, mx + 10, my + 15, 4, 1, C.grisSh);
    rect(g, mx + 20, my + 3, 5, 3, L.ink); kit.micro(g, '0', mx + 21, my + 3, '#7cf08a', { registrar: false });
    // la cola de nueve tuppers (tapas de colores), el primero desde la hora de comer
    const tapas = ['#3aa0a0', C.rojo, C.azul, C.amarillo, '#3aa060', '#9a5ad0', '#3aa0a0', '#e05a5a', C.blancoSh];
    for (let i = 0; i < 9; i++) {
      const tx = 223 - i * 2 - (i >> 1) - 3, ty = y - 7 - (i % 2);
      rect(g, tx - 1, ty - 1, 8, 9 + (i % 2), L.ink); rect(g, tx, ty, 6, 7 + (i % 2), C.blanco); rect(g, tx, ty, 6, 3, tapas[i]);
    }
    // el fregadero: tres tazas de eventos y la del «Foro de Innovación» con su moho, y el grifo de cuello de cisne
    const sx = 259;
    rect(g, sx, y - 1, 19, 3, C.grisSh);
    [[sx + 1, C.azul], [sx + 5, C.rojo], [sx + 9, C.blanco]].forEach(([cx, c], i) => { const ch = 6 + (i % 2) * 2; rect(g, cx - 1, y - 2 - ch, 6, ch + 1, L.ink); rect(g, cx, y - 1 - ch, 4, ch, c); });
    rect(g, sx + 3, y - 16, 7, 7, L.ink); rect(g, sx + 4, y - 15, 5, 5, C.blancoSh); px(g, sx + 5, y - 14, '#3aa040'); px(g, sx + 7, y - 13, '#3aa040'); px(g, sx + 6, y - 15, '#7ad060');
    line(g, sx + 16, y - 1, sx + 16, y - 15, C.grisSh, 2); line(g, sx + 16, y - 15, sx + 12, y - 17, C.grisSh, 2);
  }
  function fuente(g) {
    // la fuente de agua del rincón: garrafa azul, cuerpo blanco, grifos y el charco (de ahí el cartel de suelo mojado)
    const x = 286, y = 46;
    ellipse(g, x + 10, y + 8, 9, 10, L.ink); ellipse(g, x + 10, y + 8, 8, 9, C.azul); ellipse(g, x + 8, y + 6, 3, 4, C.azulHi);
    caja(g, x + 2, y + 18, 17, FL - y - 18, C.blanco, C.blancoSh);
    rect(g, x + 5, y + 26, 3, 2, C.azul); rect(g, x + 12, y + 26, 3, 2, C.rojo);
    ellipse(g, x + 6, FL + 6, 9, 2, C.azul); ellipse(g, x + 6, FL + 6, 6, 1, C.azulHi);
  }

  // ---------------------------------------------------------------- objetos
  function mesaAlta(g) {
    // la mesa alta, sin taburetes: tablero de formica crema, canto de madera, dos patas de metal y lo que queda encima
    const { x, y, w } = MESA;
    sombra(g, x + w / 2, y + 24, w / 2 + 3, 2);
    for (const lx of [x + 3, x + w - 5]) { rect(g, lx - 1, y + 5, 4, 20, L.ink); rect(g, lx, y + 5, 2, 19, C.grisSh); }
    rect(g, x + 4, y + 17, w - 8, 1, L.ink);
    polyC(g, [[x + 3, y - 1], [x + w - 3, y - 1], [x + w + 1, y + 6], [x - 1, y + 6]], '#f0e6cc');
    rect(g, x - 1, y + 6, w + 2, 3, L.ink); rect(g, x, y + 6, w, 1, L.maderaHi);
    for (const [cx, c] of [[x + 5, C.blanco], [x + 10, C.rojo], [x + 24, C.blanco]]) { rect(g, cx - 1, y - 5, 5, 6, L.ink); rect(g, cx, y - 4, 3, 4, c); }
    ellipse(g, x + 29, y + 3, 4, 1, C.blancoSh); rect(g, x + 27, y + 2, 3, 1, '#d49a48');      // la media tostada
  }
  function taper(g, x, y) {
    sombra(g, x + 4, y + 6, 6, 1);
    caja(g, x, y + 2, 9, 5, '#dce4e8', '#a8b4b8'); caja(g, x - 1, y, 11, 3, C.azul, null);
  }
  function senalMojado(g) {
    // primer plano: el caballete amarillo de «suelo mojado» (no tapa a nadie)
    const x = 295, y = 141;
    sombra(g, x + 9, y, 11, 2);
    polyC(g, [[x, y], [x + 18, y], [x + 14, y - 20], [x + 4, y - 20]], C.amarillo);
    poly(g, [[x + 9, y - 16], [x + 14, y - 6], [x + 4, y - 6]], L.ink); rect(g, x + 8, y - 13, 2, 4, C.amarillo);
  }
  function tubo(g, t) {
    // el fluorescente que parpadea sobre Gertrudis: tubo encendido o apagado (la sala la oscurece la penumbra del arte)
    const f = art.penumbra ? (art.penumbra({}, t) ? 0 : 1) : 1;
    const x = 140, y = 3, w = 46;
    rect(g, x - 2, y - 2, w + 4, 7, L.ink); rect(g, x, y, w, 3, f ? '#fbfff0' : C.grisSh);
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    mesa_alta: { ...Lo.mesa_alta, draw: (g) => mesaAlta(g) },
    taper_suelo: { ...Lo.taper_suelo, draw: (g, view) => { if (view.visible !== false) taper(g, 257, 126); } },
  };
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    foreground(g) { senalMojado(g); },
    animate(g, view, t) {
      tubo(g, t);
      const T = t || 0, k = (T % 1600) / 1600;                                                // la fuente gotea
      if (k < 0.5) { g.fillStyle = C.azulHi; g.fillRect(292, 81 + Math.floor(k * 2 * 16), 1, 2); }
      if (Math.floor(T / 700) % 3 === 0) { g.fillStyle = '#7cf08a'; g.fillRect(VENDING.x + VENDING.w - 8, VENDING.y + 14, 1, 1); }
    },
  };
}
