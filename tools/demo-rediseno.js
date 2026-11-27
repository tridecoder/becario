// SALA DE DEMOSTRACIÓN del kit y del motor del rediseño (NO está en el juego: la registra en caliente
// tools/test-motor.mjs). Sirve también de EJEMPLO para los artistas, en el estilo del juego (docs/ART_GUIDE.md): núcleo,
// techo, pared y suelo en planos, rótulos de zona colgados, placa de destino, umbral y puerta abierta, mesa exenta con
// walkbox en U y z-orden, PNJ sentado y «tras la mesa», penumbra con foco y actor exento, zona con escala propia, objeto
// pequeño (margen de toque) con contorno oscuro. Coordenadas como en cualquier content/rooms/art/<sala>.art.js.
import { buildRoom } from '../content/lib/room.js';
import * as kit from '../content/lib/kit.js';
import { rect, label } from '../engine/draw.js';
import { L, caja, sombra, techo, pared, suelo, nucleo, puertaAbierta, placaSala, rotuloZona, umbral, mesa } from '../content/rooms/art/lib-limpio.js';

const W = 400, FL = 92;
const MESA = { x: 196, y: 84, w: 104, h: 14 };        // tablero (la mesa exenta del plano medio)

function drawSala(g) {
  techo(g, 0, W, { h: 12, tubos: [150, 300] });
  pared(g, 96, 154, { y: 15, FL, c: '#2f7a74', sh: '#286a64' });                      // Web
  pared(g, 250, W - 250, { y: 15, FL, c: '#4a4070', sh: '#3e3660' });                 // Desarrollo
  suelo(g, 96, W - 96, { FL, c: '#8a8c94', sh: '#6a6c74', junta: '#5a5c64', paso: 32 });
  rect(g, 247, 15, 6, FL - 15, '#24222a');                                             // la pilastra en el cambio de zona
  // el NÚCLEO (izquierda, como en la Redacción): escalera que sube/baja + ascensor + placas + umbrales
  nucleo(g, 'pecera', FL, { width: W });
  // rótulos de zona colgados del techo, centrados sobre su zona
  rotuloZona(g, 205, 20, 'web', { colgado: 4 });
  rotuloZona(g, 325, 20, 'desarrollo', { colgado: 4 });
  // puerta abierta, placa de destino (nombre llano: «DESPACHOS») y umbral del color del destino
  puertaAbierta(g, 112, 36, 30, FL - 36, { dentro: (gg) => rect(gg, 112, 36, 30, FL - 36, '#6a4630') });
  placaSala(g, 104, 20, 'pajarera');
  umbral(g, 110, FL + 1, 34, 5, kit.DEPTO.direccion.c);
  // un cartel con texto ajustado a su soporte (fuente del juego si cabe; si no, 3×5)
  caja(g, 352, 40, 40, 20, L.papel, L.papelSh);
  kit.texto(g, 'SOLO CÓDIGO', 352, 40, 40, 20, { color: L.rojo });
}
function drawMesa(g) {
  sombra(g, MESA.x + MESA.w / 2, MESA.y + MESA.h + 4, MESA.w / 2 + 4, 3);
  mesa(g, MESA.x, MESA.y, MESA.w, { alto: MESA.h, patas: 8 });
}
function drawTaza(g) {          // objeto PEQUEÑO a propósito (6×6): el motor le da margen de toque (12×10 / 16×12)
  caja(g, 212, 52, 6, 6, L.blanco, L.papelSh); rect(g, 218, 54, 1, 2, L.ink);
}
function drawExpositor(g) {     // interactivo: contorno oscuro y una sombra
  caja(g, 160, 60, 20, 30, L.rojo, L.rojoSh, { sd: 2 }); label(g, 'A', 166, 66, L.blanco);
}

export const art = {
  room: 'demo_rediseno',
  width: W,
  rediseno: true,
  scale: { yFar: 100, far: 0.88, yNear: 142, near: 1.02 },
  // walkbox en U alrededor de la mesa (la mesa queda en la muesca: se puede estar delante, a los lados y, por la franja
  // de atrás, DETRÁS de ella) + una zona con escala propia. La unión de varios polígonos es el suelo.
  walkboxes: [
    { id: 'suelo', poly: [[50, 100], [190, 100], [190, 114], [306, 114], [306, 100], [396, 100], [398, 142], [2, 142], [2, 118], [50, 118]] },
    { id: 'tras_mesa', poly: [[186, 99], [310, 99], [310, 104], [186, 104]] },
    { id: 'tarima', poly: [[150, 128], [190, 128], [190, 142], [150, 142]], scale: 1.12 },
  ],
  entries: { pecera: [40, 124, 'right'], ascensor: [69, 108, 'down'] },
  layout: {
    ascensor_demo: { rect: [50, 26, 42, 66], walkTo: [69, 106], face: 'up' },
    puerta_demo: { rect: [110, 34, 34, 58], walkTo: [127, 106], face: 'up' },
    mesa_demo: { rect: [MESA.x, MESA.y, MESA.w, MESA.h], walkTo: [248, 122], face: 'up', layer: 'sorted', zy: MESA.y + MESA.h + 4, prop: true, draw: drawMesa },
    taza_demo: { rect: [212, 52, 6, 6], walkTo: [215, 118], face: 'up', draw: drawTaza },
    expositor_demo: { rect: [160, 60, 20, 30], walkTo: [170, 108], face: 'up', draw: drawExpositor },
    // PNJ: uno sentado de cara (en una silla que pinta la sala), otro «tras la mesa» (la mesa le tapa de cintura abajo)
    paco_ticket: { at: [330, 120, 'down'], pose: 'sentado', walkTo: [300, 126], face: 'right' },
    celestino: { at: [248, 101, 'down'], pose: 'tras_mesa', walkTo: [222, 110], face: 'right' },
    lector_medio: { at: [370, 110, 'down'], luz: 1 },
  },
  draw: drawSala,
  // penumbra con un foco sobre el expositor; el Lector Medio exento (luz: 1), los demás a ×0,22
  penumbra(view) {
    if (!view.flag('demo_penumbra')) return null;
    return { color: '#080c24', alpha: 0.6, spots: [[170, 74, 24, 30]] };
  },
};

export const logic = {
  id: 'demo_rediseno',
  name: 'Demo del rediseño',
  music: null,
  flags: { demo_penumbra: 'bool · demo · penumbra encendida' },
  objects: [
    { id: 'ascensor_demo', name: 'ascensor', desc: 'Ascensor del núcleo.' },
    { id: 'puerta_demo', name: 'puerta de Dirección', exit: { room: 'pecera' } },
    { id: 'mesa_demo', name: 'mesa', desc: 'Una mesa exenta.' },
    { id: 'taza_demo', name: 'taza', desc: 'Una taza diminuta.' },
    { id: 'expositor_demo', name: 'expositor', desc: 'Interactivo: con su contorno.' },
  ],
  actors: [
    { id: 'paco_ticket', handlers: { hablar: 'Hola.' } },
    { id: 'celestino', handlers: { hablar: 'Buenas.' } },
    { id: 'lector_medio' },
  ],
};

export default buildRoom(logic, art);
