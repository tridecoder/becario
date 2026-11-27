// PLANTILLA DE ARTE Y GEOMETRÍA DE SALA (pareja de content/rooms/_plantilla.js; no registrada).
// El estilo del juego (docs/ART_GUIDE.md): planos de color lisos, UNA sombra por pieza, contorno oscuro en lo que se
// toca, pocos objetos y grandes. Piezas comunes en ./lib-limpio.js. Vista previa: node tools/sala.mjs <id> (o
// node tools/capturas-arte.mjs --solo=<id>).
import { rect } from '../../../engine/draw.js';
import { L, caja, sombra, techo, pared, suelo, puertaAbierta } from './lib-limpio.js';

const W = 320;

const layout = {
  // OBJETOS: rect [x, y, w, h] o poly [[x,y],...]; walkTo [x, y] y face: dónde se coloca Bruno y hacia dónde mira.
  // Opcional: priority (solapes), walk:false, layer ('back' | 'sorted' | 'front'), zy, cache, y el dibujo:
  //   draw(g, view, t)              → dibujo propio cada frame (view.state, view.flag('x') de solo lectura)
  //   sprites: { <estado>: fn, default: fn }   → un dibujo por estado del objeto (estados en la lógica: `states`)
  cajon: {
    rect: [200, 70, 30, 28], walkTo: [214, 112], face: 'up', cache: true,
    sprites: {
      cerrado: (g) => { caja(g, 200, 70, 30, 28, L.metal, L.metalSh, { sd: 2 }); rect(g, 212, 76, 6, 2, L.ink); rect(g, 212, 88, 6, 2, L.ink); },
      abierto: (g) => { caja(g, 200, 70, 30, 28, L.metal, L.metalSh, { sd: 2 }); caja(g, 198, 72, 34, 10, L.metalHi, L.metalSh); },
    },
  },
  papel: { rect: [150, 92, 14, 6], walkTo: [156, 114], face: 'up', priority: 1, draw: (g) => caja(g, 150, 92, 14, 6, L.papel, L.papelSh) },
  plantilla_a_vestibulo: { rect: [10, 30, 36, 68], walkTo: [30, 112], face: 'left' },
  // PNJ: at = [x, y (pies), dir]; walkTo/face para hablarle; positions = sitios con nombre (la lógica elige con `pos`)
  gervasio_acta: { at: [120, 110, 'right'], positions: { mesa: { at: [120, 110, 'right'] }, rincon: { at: [290, 112, 'left'] } } },
};

export default {
  room: 'plantilla',
  width: W,                                          // > 320 = scroll horizontal
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  walkboxes: [{ id: 'suelo', poly: [[6, 104], [W - 6, 104], [W - 2, 142], [2, 142]] }],
  entries: {                                         // se llaman como la sala de la que se viene
    vestibulo: [30, 118, 'right'],
  },
  layout,
  draw(g) {                                          // fondo estático: se pinta UNA vez (cacheado)
    techo(g, 0, W, { h: 12, tubos: [140] });
    pared(g, 0, W, { y: 15, FL: 100, c: '#d4cab4', sh: '#b8ac92' });              // nunca verde vivo: es de Bruno
    suelo(g, 0, W, { FL: 100, c: '#8c5631', sh: '#623a1f', junta: '#4c2c18' });
    puertaAbierta(g, 10, 30, 36, 70, { dentro: (gg) => rect(gg, 10, 30, 36, 70, '#3a3c46') });
    sombra(g, 215, 99, 18, 3);
  },
  // dynamic: true,                                   // repintar draw() tras cada setFlag (si el fondo depende de flags)
  // animate(g, view, t) {},                          // cada frame, detrás de los actores
  // foreground(g, view, t) {},                       // una vez, delante de los actores (columnas, plantas)
  // overlay(g, view, t) {},                          // cada frame, delante de todo (lluvia, luz)
};
