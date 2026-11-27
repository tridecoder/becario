// SALA `administracion` — Administración, «La Ventanilla». Arte y geometría (rediseño, docs/GUIA_REDISENO.md §4, §10).
// Biblia §3.8 + adenda §3.8. Oficina institucional verde sanatorio, fluorescente enfermo. Cuatro zonas con su suelo, filete y
// pilastra: ESPERA (la boca del pasillo, sin puerta, con la placa «2 MARKETING ◄ / Y COMERCIAL», horario, dispensador de turnos, pared de
// trofeos de notas rechazadas sobre el cartel del triplicado y el banco), VENTANILLA (cabina de cristal con BEGOÑA sentada tras el
// mostrador y el agujerito a 14 px de su cara), CONTROLLING (despacho acristalado: don EVARISTO sentado con su lupa, la coma
// enmarcada como una coma y las torres de contratos leídos) y ARCHIVO (EJEMPLARES entero).
import { administracionLimpia } from './lib-administracion-limpia.js';

const W = 320;
const FL = 97;                                                                              // línea pared / suelo
const BENCH_ZY = 109, BOOTH_ZY = 100, DESK_ZY = 101;

const layout = {
  administracion_a_ecosistema: { rect: [4, 8, 38, 90], walkTo: [26, 112], face: 'left' },
  cartel_horario: { rect: [42, 30, 36, 28], walkTo: [58, 112], face: 'up' },
  dispensador_turnos: { rect: [44, 62, 22, 36], walkTo: [58, 112], face: 'up' },
  pared_rechazadas: { rect: [79, 14, 78, 24], walkTo: [118, 112], face: 'up' },
  cartel_recorte: { rect: [79, 39, 78, 52], walkTo: [118, 112], face: 'up' },
  // la cabina: cristal y rótulo (el mostrador lo pinta el frente, ordenado por z, delante de Begoña)
  ventanilla: { rect: [164, 34, 58, 38], walkTo: [193, 114], face: 'up' },
  mostrador_ventanilla: { rect: [160, 34, 66, 70], layer: 'sorted', zy: BOOTH_ZY, prop: true, cache: true, cachePad: 8 },
  // [N7] el sobre de la cesta, en el canto izquierdo del mostrador; [N2] el roscón de Begoña, en el derecho
  sobre_cesta: { rect: [159, 76, 12, 10], walkTo: [146, 114], face: 'right', priority: 2, layer: 'sorted', zy: BOOTH_ZY + 1 },
  roscon_begona: { rect: [215, 76, 12, 10], walkTo: [240, 116], face: 'left', priority: 2, layer: 'sorted', zy: BOOTH_ZY + 1 },
  sellos: { rect: [168, 73, 22, 11], walkTo: [178, 114], face: 'up', priority: 1, layer: 'sorted', zy: BOOTH_ZY - 2, cache: true, cachePad: 4 },
  // ([N7] [N2] tanda 3: la caja de las tazas acaba en 217; a su derecha, el roscón de los tres sellos)
  tazas_begona: { rect: [203, 73, 14, 11], walkTo: [212, 114], face: 'up', priority: 1, layer: 'sorted', zy: BOOTH_ZY - 2, cache: true, cachePad: 4 },
  puerta_controlling: { rect: [226, 42, 20, 56], walkTo: [238, 114], face: 'up' },
  contratos_evaristo: { rect: [262, 58, 12, 40], walkTo: [266, 114], face: 'up', priority: 1 },
  coma_enmarcada: { rect: [250, 33, 18, 20], walkTo: [258, 114], face: 'up', priority: 1 },
  archivador_ejemplares: { rect: [278, 38, 42, 60], walkTo: [298, 112], face: 'up' },
  // muebles de plano medio (sin hotspot): el banco de espera y la mesa de Evaristo, ordenados por z
  banco_espera: { rect: [84, 92, 74, 20], layer: 'sorted', zy: BENCH_ZY, prop: true, cache: true, cachePad: 10 },
  mesa_evaristo: { rect: [226, 78, 48, 22], layer: 'sorted', zy: DESK_ZY, prop: true, cache: true, cachePad: 10 },
  // Begoña, SENTADA tras el mostrador. Bruno le habla desde la izquierda de la cabina, de perfil, junto al agujerito
  // (nunca delante de ella): el agujero está a 14 px de su cara
  begona_triplicado: { at: [196, 98, 'down'], pose: 'tras_mesa', walkTo: [150, 120], face: 'right' },   // ([N7] tanda 3: de 158 a 150, para no tapar el sobre de la cesta)
  // Evaristo, SENTADO dentro de su despacho (lupa en la mesa); `puerta`: sale a la puerta de cristal, de pie, cuando se le llama
  evaristo_salvedad: { at: [256, 99, 'down'], pose: 'sentado', walkTo: [226, 126], face: 'right',
    positions: { despacho: { at: [256, 99, 'down'], pose: 'sentado' }, puerta: { at: [238, 107, 'left'], walkTo: [212, 114], face: 'right' } } },
};

const ART = {
  room: 'administracion',
  width: 320,
  rediseno: true,
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // suelo con forma: el banco de espera (hasta y 109) y el cubo del rincón quedan fuera; la franja de atrás deja pasar a Evaristo
  walkboxes: [
    { id: 'espera', poly: [[8, 104], [82, 104], [82, 142], [26, 142], [26, 128], [2, 128], [2, 116], [8, 116]] },
    { id: 'centro', poly: [[80, 110], [312, 110], [318, 142], [80, 142]] },
    { id: 'fondo', poly: [[158, 104], [312, 104], [312, 112], [158, 112]] },
  ],
  entries: { ecosistema: [30, 116, 'right'] },
  layout,
};
export default administracionLimpia(ART, { W, FL, BENCH_ZY });
