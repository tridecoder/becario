// ARTE del reservado del Mesón La Bobina (`meson`, solo del epílogo). Misma
// geometría, mismos objetos, estados, walkboxes, entradas y SITIOS que meson.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: pared encalada CREMA, vigas de madera oscura, zócalo de AZULEJO blanco y azul (el único patrón de la
//     sala), suelo de BARRO COCIDO con unas pocas juntas grandes; acentos: la luz de sodio naranja de la nave, el rojo de
//     la rotativa y del espumillón;
//   · todo lo que el guion pide sigue ahí: las fotos de las comidas de la casa (menos y más grandes), la ventana a la nave
//     de la Benita con el papel que corre, la «Comida de verano, 1998» (y su hueco más claro en la cal), la puerta de la
//     calle (cerrada / abierta, con la noche y la lluvia), la mesa para cuarenta con sus treinta y ocho servicios sin
//     tocar y los dos usados (Brais y Bruno; la lata de atún), el menú (con el faldón de Siestatón si se patrocinó), el
//     roscón (entero / cortado), el jamón de Ramírez, las croquetas con su hueco de cinta y el fardo de periódicos;
//   · Navidad decadente: el espumillón pelado en la viga, una bola sola y un copo de papel en el cristal;
//   · fuera el atrezo mudo: el humo, las grietas y el azulejo que falta, las servilletas en pico y el halo de las lámparas.
import { rect, hline, vline, line, poly, ellipse, px } from '../../../engine/draw.js';
import { drawText } from '../../../engine/font.js';
import { L, caja, polyC, sombra, espumillon, bola } from './lib-limpio.js';

const C = {
  viga: '#4a2e1c', vigaSh: '#2e1c10', vigaHi: '#6a4428',
  cal: '#ecdfc0', calSh: '#d4c49c', calHueco: '#f6eed6',
  azulejo: '#f4f2ea', azul: '#3a64b0', juntaAz: '#c8c4b4', liston: '#8c5631',
  barro: '#a85a3a', barroSh: '#8a4630', juntaB: '#7a3c26',
  nave: '#e0903c', naveSh: '#a85e24', naveFondo: '#5a3418', maquina: '#8a8c94', maquinaSh: '#5e6068', cilindro: '#3a3c44',
  sepia: '#c8a878', sepiaSh: '#a8885a', mantel: '#f4eedc', mantelSh: '#d8ceb0', plato: '#fbf8ee', copa: '#c8d4dc',
  noche: '#1e2a4a', nocheHi: '#4a5a8a', rojo: '#cc2c20', puerta: '#6a3e22', puertaSh: '#4a2a16',
};

/** El jamón de Ramírez (lazo rojo y pezuña), tumbado: `dir` 1 mira a la derecha. También lo lleva Celestino. */
export function jamonLimpio(g, jx, jy, dir = 1) {
  sombra(g, jx + 7 * dir, jy + 2, 8, 1);
  const pts = [[0, 1], [2, -1], [6, -3], [11, -3], [14, -1], [14, 2], [0, 2]].map(([x, y]) => [jx + x * dir, jy + y]);
  polyC(g, pts, '#a8503a');
  hline(g, dir > 0 ? jx + 5 : jx - 12, jy - 2, 7, '#c8785a');
  rect(g, dir > 0 ? jx - 2 : jx, jy, 2, 2, L.ink);                                           // la pezuña
  vline(g, jx + 4 * dir, jy - 2, 4, L.rojo); px(g, jx + 3 * dir, jy - 3, L.rojo); px(g, jx + 5 * dir, jy - 3, L.rojo);   // el lazo
}
/** La bandeja de croquetas del brindis: todas menos una, con el hueco tapado con cinta americana. */
export function bandejaLimpia(g, x, y, conSombra = true) {
  if (conSombra) sombra(g, x + 8, y + 4, 10, 1);
  caja(g, x, y - 1, 17, 5, '#c8cad2', '#8a8c94');
  for (let c = 0; c < 5; c++) {
    const cx = x + 2 + c * 3;
    if (c === 3) { rect(g, cx - 1, y - 2, 3, 2, '#a8a8a4'); continue; }                    // la cinta
    rect(g, cx, y - 2, 2, 2, '#c8843c'); px(g, cx, y - 2, '#e8b060');
  }
}
/** El fardo de periódicos atado con cordel (en el suelo; Maripaz le da con el mazo). */
export function fardoLimpio(g, x, y) {
  sombra(g, x + 9, y + 1, 11, 2);
  caja(g, x, y - 11, 19, 11, '#ece4cc', '#c8bea0');
  for (const yy of [y - 8, y - 5]) hline(g, x + 1, yy, 17, '#c8bea0');
  hline(g, x + 3, y - 10, 8, L.ink); px(g, x + 13, y - 10, L.rojo); px(g, x + 14, y - 10, L.rojo);
  vline(g, x + 8, y - 11, 11, L.madera); hline(g, x + 1, y - 5, 17, L.madera);
}
/** La «Comida de verano, 1998» en planos: cielo, parra, la mesa al sol, cinco cabezas y, al fondo, el chico pálido. */
export function foto98Limpia(g, x, y, w, h) {
  rect(g, x - 2, y - 2, w + 4, h + 4, L.ink); rect(g, x - 1, y - 1, w + 2, h + 2, L.laton);
  rect(g, x, y, w, h, '#9ac0d8'); rect(g, x, y + (h >> 1) - 1, w, (h >> 1) + 1, '#7a9a52');
  if (w >= 12) {
    rect(g, x + 1, y + h - 4, w - 2, 2, C.mantel);
    for (let i = 0; i < Math.min(5, (w - 4) >> 2); i++) { const cx = x + 2 + i * 4; rect(g, cx, y + h - 7, 2, 3, ['#cc2c20', '#3a64b0', '#e2b444', '#8c5631', '#f3ead0'][i]); px(g, cx, y + h - 8, '#e8b48c'); }
    rect(g, x + w - 3, y + 2, 2, 5, '#f4f2ea'); px(g, x + w - 3, y + 1, '#f6e8dc'); rect(g, x + w - 5, y + 5, 2, 1, '#cfd8dc');
  }
}

export function mesonLimpia(art, G) {
  const { W, FL, VENT, PUERTA, FOTO_98, MESA, ATRAS, DELANTE, Y_ATRAS, Y_DELANTE, CABECERA, ROSCON, FARDO } = G;

  // ---------------------------------------------------------------- fondo
  function paredes(g) {
    // vigas: un plano oscuro con las cabezas de las viguetas y la viga maestra
    rect(g, 0, 0, W, 10, C.vigaSh);
    for (let x = 0; x < W; x += 40) rect(g, x, 0, 18, 9, C.viga);
    rect(g, 0, 10, W, 4, C.viga); hline(g, 0, 10, W, C.vigaHi); hline(g, 0, 14, W, L.ink);
    // cal crema con su franja de sombra bajo la viga
    rect(g, 0, 15, W, 43, C.cal); rect(g, 0, 15, W, 3, C.calSh);
    // listón y zócalo de azulejo (blanco con la cruz azul): el patrón de la sala
    rect(g, 0, 58, W, 3, C.liston); hline(g, 0, 58, W, L.maderaHi); hline(g, 0, 61, W, L.ink);
    rect(g, 0, 62, W, FL - 65, C.azulejo);
    rect(g, 0, 62, W, 4, C.azul); hline(g, 0, 66, W, L.ink);                                       // la cenefa azul
    for (let ty = 67; ty < FL - 3; ty += 10) hline(g, 0, ty + 9, W, C.juntaAz);
    for (let tx = 0; tx < W; tx += 10) vline(g, tx, 67, FL - 70, C.juntaAz);
    rect(g, 0, FL - 3, W, 3, L.maderaSh); hline(g, 0, FL, W, L.ink);
    // suelo de barro cocido: un tono, la franja de sombra y unas pocas juntas grandes en perspectiva
    rect(g, 0, FL + 1, W, 144 - FL - 1, C.barro); rect(g, 0, FL + 1, W, 3, C.barroSh);
    const vpx = 170, vpy = 26, k0 = (FL + 4 - vpy) / (144 - vpy);
    for (let xb = -200; xb <= W + 200; xb += 44) line(g, Math.round(vpx + (xb - vpx) * k0), FL + 4, xb, 143, C.juntaB);
    for (const fy of [108, 124]) hline(g, 0, fy, W, C.juntaB);
  }
  function ventana(g) {
    const { x, y, w, h } = VENT;
    rect(g, x - 4, y - 4, w + 8, h + 8, L.ink); rect(g, x - 3, y - 3, w + 6, h + 6, L.madera); rect(g, x + w + 1, y - 3, 2, h + 6, L.maderaSh);
    // la nave de la Benita: luz de sodio, cuatro cuerpos grises con sus cilindros y la franja roja
    rect(g, x, y, w, h, C.nave); rect(g, x, y, w, 6, C.naveSh);
    for (const lx of [x + 18, x + 50, x + 82]) { rect(g, lx - 4, y + 1, 9, 2, C.naveFondo); hline(g, lx - 3, y + 3, 7, '#fff0b0'); }
    for (let i = 0; i < 4; i++) {
      const bx = x + 4 + i * 24, by = y + 16;
      rect(g, bx, by, 20, h - 18, C.maquina); rect(g, bx + 17, by, 3, h - 18, C.maquinaSh);
      ellipse(g, bx + 6, by + 8, 4, 4, C.cilindro); ellipse(g, bx + 14, by + 16, 4, 4, C.cilindro);
      rect(g, bx + 2, by + h - 22, 16, 2, L.rojo);
    }
    rect(g, x, y + h - 3, w, 3, C.naveFondo);
    for (const mx of [x + 33, x + 66]) rect(g, mx, y, 2, h, L.madera);
    rect(g, x, y + 19, w, 1, L.madera);
    rect(g, x - 5, y + h + 2, w + 10, 3, L.maderaHi); hline(g, x - 5, y + h + 5, w + 10, L.ink);
    // un copo de papel pegado en el cristal (le falta un brazo)
    for (const [cx, cy] of [[x + 25, y + 9]]) { hline(g, cx - 3, cy, 7, L.blanco); vline(g, cx, cy - 3, 4, L.blanco); line(g, cx - 2, cy - 2, cx + 2, cy + 2, L.blanco); }
  }
  /** Una foto de una comida de la casa: marco de madera, sepia lisa, una fila de cabezas y el mantel. */
  function fotoComida(g, x, y, w, h) {
    caja(g, x - 2, y - 2, w + 4, h + 4, L.madera, L.maderaSh);
    rect(g, x, y, w, h, C.sepia); rect(g, x, y, w, 3, C.sepiaSh);
    const n = Math.max(2, Math.floor(w / 5));
    for (let i = 0; i < n; i++) { const cx = Math.round(x + 3 + i * ((w - 6) / (n - 1))); rect(g, cx - 1, y + h - 8, 3, 3, '#7a5a3a'); rect(g, cx - 1, y + h - 5, 3, 2, '#5a3e26'); }
    rect(g, x + 1, y + h - 3, w - 2, 2, C.mantel);
  }
  function fotos(g) {
    fotoComida(g, 14, 22, 28, 18); fotoComida(g, 54, 24, 32, 20); fotoComida(g, 26, 46, 22, 9);
    fotoComida(g, 216, 22, 30, 20);
    // la puntilla y el hueco de la «Comida de verano, 1998» (la foto es un objeto: la descuelga Íñigo)
    const f = FOTO_98;
    rect(g, f.x - 2, f.y - 2, f.w + 4, f.h + 4, C.calHueco);
    line(g, f.x + 3, f.y - 1, f.x + (f.w >> 1), f.y - 4, C.calSh); line(g, f.x + f.w - 4, f.y - 1, f.x + (f.w >> 1), f.y - 4, C.calSh);
    px(g, f.x + (f.w >> 1), f.y - 4, L.ink);
  }
  function lamparas(g) {
    for (const lx of [92, 196]) {
      vline(g, lx, 14, 10, L.ink);
      polyC(g, [[lx - 7, 31], [lx + 7, 31], [lx + 3, 23], [lx - 3, 23]], '#2e6a4a');
      rect(g, lx - 2, 31, 5, 1, '#fff0b0');
    }
  }
  function sillasAtras(g) {
    // los respaldos de escalera de la fila de atrás asoman por encima de la mesa (Brais ocupa la última)
    ATRAS.forEach((sx, i) => {
      if (i === ATRAS.length - 1) return;
      const x = sx - 3, y = 84;
      for (const lx of [x, x + 6]) rect(g, lx, y, 2, 13, L.maderaSh);
      rect(g, x, y, 8, 2, L.madera); rect(g, x + 1, y + 5, 6, 2, L.madera);
    });
    // la silla de la cabecera (la de Bruno; luego, la de Ramírez): de perfil, mirando a la mesa
    const cx = 256, cy = 98;
    caja(g, cx + 3, cy - 13, 4, 24, L.madera, L.maderaSh);
    caja(g, cx - 7, cy + 7, 14, 4, L.madera, L.maderaSh);
    for (const lx of [cx - 6, cx + 4]) rect(g, lx, cy + 11, 2, 10, L.maderaSh);
  }
  function fondo(g) {
    paredes(g); ventana(g); fotos(g); lamparas(g); sillasAtras(g);
    // Navidad decadente: espumillón pelado en la viga (dorado y rojo) y una bola sola
    espumillon(g, 8, 150, 15, { sag: 5 });
    espumillon(g, 170, 284, 15, { sag: 4, c: '#e0403a', sh: '#9a2020', hueco: 3 });
    bola(g, 236, 15, L.laton, 4);
  }

  // ---------------------------------------------------------------- objetos
  function mesa(g) {
    const { x0, x1, y0, y1, faldon } = MESA;
    sombra(g, (x0 + x1) >> 1, faldon + 1, (x1 - x0) >> 1, 3, 0.4);
    // el mantel: tablero claro, faldón con su sombra y el bajo; sin pliegues
    rect(g, x0 - 1, y0 - 1, x1 - x0 + 4, faldon - y0 + 2, L.ink);
    rect(g, x0, y0, x1 - x0 + 2, y1 - y0, C.mantel);
    rect(g, x0, y1, x1 - x0 + 2, faldon - y1, C.mantelSh); hline(g, x0, y1, x1 - x0 + 2, '#fbf8ee');
    rect(g, x0, faldon - 2, x1 - x0 + 2, 1, '#bcb08e');
    rect(g, x1, y0, 2, faldon - y0, '#bcb08e');                                                   // la cabecera
    const servicio = (x, y, usado) => {
      ellipse(g, x, y, 4, 2, '#a89c7a'); ellipse(g, x, y, 3, 1, C.plato);
      rect(g, x + 4, y - 4, 2, 3, C.copa); px(g, x + 4, y - 1, '#9aa4ac');
      if (usado) { px(g, x - 1, y, '#8c5631'); px(g, x + 1, y, L.rojo); px(g, x + 4, y - 3, '#a82030'); }
    };
    // treinta y ocho servicios sin tocar…
    ATRAS.forEach((x, i) => { if (i < ATRAS.length - 1) servicio(x, Y_ATRAS, false); });
    DELANTE.forEach((x) => servicio(x, Y_DELANTE, false));
    // …y dos usados: el de Brais (fila de atrás, el último, con la lata de atún vacía) y el de Bruno (cabecera)
    const xb = ATRAS[ATRAS.length - 1];
    servicio(xb, Y_ATRAS, true); caja(g, xb - 9, Y_ATRAS - 1, 5, 3, '#c8cad2', null);
    servicio(CABECERA.x, CABECERA.y, true);
  }
  function menu(g, view) {
    const x = 226, y = 94;
    caja(g, x, y, 9, 12, L.blanco, L.papelSh);
    hline(g, x + 2, y + 2, 5, L.rojo);
    for (let i = 0; i < 3; i++) hline(g, x + 2, y + 4 + i * 2, 3 + (i % 2), L.texto);
    if (view && view.flag && view.flag('cena_patrocinada')) rect(g, x + 1, y + 8, 7, 2, '#ff7a52');
  }
  function roscon(g, view) {
    const { x, y, w } = ROSCON;
    sombra(g, x + (w >> 1), y + 4, (w >> 1) + 2, 1);
    ellipse(g, x + (w >> 1), y + 4, (w >> 1) + 2, 2, L.papelSh); ellipse(g, x + (w >> 1), y + 4, (w >> 1) + 1, 1, L.blanco);
    // la rosca de lado: un plano dorado con contorno, el azúcar y la fruta
    polyC(g, [[x + 1, y + 4], [x + 2, y], [x + w - 3, y], [x + w - 1, y + 4]], '#d49a48');
    hline(g, x + 3, y + 1, w - 6, '#f3ead0'); px(g, x + 3, y + 2, L.rojo); px(g, x + w - 4, y + 2, '#3aa040'); px(g, x + (w >> 1), y + 2, L.laton);
    if (view.state === 'cortado') { rect(g, x + w - 5, y, 4, 4, L.blanco); vline(g, x + w - 6, y, 4, '#f2dca0'); }
  }
  function jamon(g, view) { if (view.state === 'cabecera') jamonLimpio(g, 244, 101, -1); else jamonLimpio(g, 160, 103, 1); }
  function puerta(g, abierta) {
    const { x, y, w, h } = PUERTA;
    rect(g, x - 4, y - 4, w + 8, h + 4, L.ink); rect(g, x - 3, y - 3, w + 6, h + 3, L.madera); rect(g, x + w + 1, y - 3, 2, h + 3, L.maderaSh);
    if (abierta) {
      rect(g, x, y, w, h, C.noche);
      for (let i = 0; i < 6; i++) vline(g, x + 3 + i * 4, y + 6 + (i * 11) % 34, 3, C.nocheHi);     // la noche, y la lluvia
      rect(g, x, y, 3, h, C.puertaSh);                                                              // la hoja, abierta contra la jamba
      return;
    }
    rect(g, x, y, w, h, C.puerta); rect(g, x + w - 3, y, 3, h, C.puertaSh);
    caja(g, x + 4, y + 5, w - 8, 22, C.noche, null); rect(g, x + 5, y + 6, w - 10, 3, C.nocheHi);
    rect(g, x + 4, y + 33, w - 8, 22, C.puertaSh); rect(g, x + 5, y + 34, w - 11, 20, C.puerta);
    rect(g, x + 2, y + 30, 3, 3, L.laton);
  }

  const Lo = art.layout;
  const layout = {
    ...Lo,
    mesa: { ...Lo.mesa, draw: (g) => mesa(g) },
    menu_cena: { ...Lo.menu_cena, draw: (g, v) => menu(g, v) },
    roscon_cena: { ...Lo.roscon_cena, sprites: { entero: (g, v) => roscon(g, v), cortado: (g, v) => roscon(g, v), default: (g, v) => roscon(g, v) } },
    jamon_ramirez: { ...Lo.jamon_ramirez, sprites: { mesa: (g, v) => jamon(g, v), cabecera: (g, v) => jamon(g, v), default: (g, v) => jamon(g, v) } },
    croquetas: { ...Lo.croquetas, draw: (g) => bandejaLimpia(g, 140, 103) },
    fardo_periodicos: { ...Lo.fardo_periodicos, draw: (g) => fardoLimpio(g, FARDO.x, FARDO.y) },
    foto_1998: { ...Lo.foto_1998, draw: (g) => foto98Limpia(g, FOTO_98.x, FOTO_98.y, FOTO_98.w, FOTO_98.h) },
    puerta_calle: { ...Lo.puerta_calle, sprites: { cerrada: (g) => puerta(g, false), abierta: (g) => puerta(g, true), default: (g) => puerta(g, false) } },
  };
  return {
    ...art,
    layout,
    draw(g) { fondo(g); },
    animate(g, view, t) {
      // la banda de papel corre por la rotativa (la Benita tira) y el piloto de la nave parpadea
      const T = t || 0, { x, y, w, h } = VENT, by = y + 22;
      for (let i = 0; i < w; i++) {
        g.fillStyle = ((i + Math.floor(T / 60)) % 12) < 2 ? '#d8d0b8' : '#f4eedc';
        g.fillRect(x + i, by + Math.round((i / w) * 6), 1, 2);
      }
      for (const mx of [x + 33, x + 66]) { g.fillStyle = L.madera; g.fillRect(mx, by - 1, 2, 10); }
      if (Math.floor(T / 500) % 2 === 0) { g.fillStyle = '#ff4030'; g.fillRect(x + w - 8, y + h - 8, 2, 2); }
    },
  };
}

/** El plano detalle del haba, en planos (la manga es la de la parka verde de Bruno). */
export function detalleHabaLimpio(g, r) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, C.mantel);
  for (let i = 0; i < w; i += 24) vline(g, x + i, y, h, C.mantelSh);
  const cx = x + (w >> 1), cy = y + (h >> 1) + 4;
  ellipse(g, cx, cy, 45, 19, L.ink); ellipse(g, cx, cy, 44, 18, C.plato); ellipse(g, cx, cy, 34, 13, '#f0ead8');
  poly(g, [[cx - 27, cy + 5], [cx + 23, cy + 7], [cx + 19, cy - 11], [cx - 21, cy - 15]], L.ink);
  poly(g, [[cx - 26, cy + 4], [cx + 22, cy + 6], [cx + 18, cy - 10], [cx - 20, cy - 14]], '#d49a48');
  poly(g, [[cx - 22, cy - 2], [cx + 18, cy], [cx + 16, cy - 8], [cx - 18, cy - 11]], '#f2dca0');   // la miga
  rect(g, cx - 12, cy - 15, 4, 2, L.rojo); rect(g, cx + 6, cy - 14, 4, 2, '#3aa040'); rect(g, cx - 2, cy - 15, 3, 2, L.laton);
  ellipse(g, cx + 3, cy - 4, 6, 4, L.ink); ellipse(g, cx + 3, cy - 4, 5, 3, '#7a4a28'); rect(g, cx + 1, cy - 6, 3, 1, '#a86a3a');   // el haba
  // la mano de Bruno con la manga de la parka verde, que ya va a esconderla
  rect(g, x + w - 31, y + h - 19, 31, 19, L.ink); rect(g, x + w - 30, y + h - 18, 30, 18, '#2ec44a'); rect(g, x + w - 30, y + h - 6, 30, 6, '#1f8a32');
  ellipse(g, x + w - 34, y + h - 12, 9, 7, L.ink); ellipse(g, x + w - 34, y + h - 12, 8, 6, '#f0bc90'); rect(g, x + w - 46, y + h - 14, 10, 3, '#f0bc90');
}
void drawText;
