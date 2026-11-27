// ARTE de la Redacción (`pecera`, 1270 px). Misma geometría, mismos
// hotspots, walkboxes, entradas, estados y posiciones que pecera.art.js: aquí solo cambia CÓMO se pinta.
//   · cada zona, UN color de pared liso (con su franja de sombra arriba y su zócalo) y UN color de suelo, del de su
//     departamento: así se lee de un vistazo dónde empieza Web, Economía, Infografía, Desarrollo y Diseño;
//   · sin trama ni ruido: nada de moqueta en losetas, terrazo con chinas, charcos de luz, halos ni viñeta;
//   · se queda todo lo que tiene hotspot o un «Mirar» (y los estados: pantalla negra/viral, cinta, kanban con la columna
//     nueva, Herminia empaquetada, semáforo, bandeja abierta, ventana al amanecer…); fuera el atrezo mudo: el extintor,
//     el reloj de la Web, el corcho de Bolsa, el calendario de Ramírez, la estantería de manuales, las rejillas del
//     techo, la bandeja de cables, el friso de tablas, el radiador, la carta de colores y la retícula de Diseño, y las
//     migas del suelo. El rincón de Desarrollo (póster, patito, «DÍAS SIN CAÍDAS: 0») se queda en dos piezas grandes.
// De Web a Desarrollo el dibujo va en las coordenadas de la sala de 800 px y se pinta corrido D (410); Diseño, D2.
import { rect, hline, vline, line, poly, ellipse, px, label } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { PECERA_ZONAS, PECERA_PUERTAS, PECERA_DIRECTORIO } from '../../lib/edificio.js';
import { HATCH, CARTEL_LADO } from './lib-secretaria.js';
import { L, caja, polyC, sombra, nucleo, placa, placaSala, rotuloZona, umbral, ventana as ventanaNoche, planta, espumillon, bola, rosconCaja } from './lib-limpio.js';

const Z = Object.fromEntries(PECERA_ZONAS.map(z => [z.id, z]));
const C = {
  techo: '#24222c', moldura: '#3e3c48', tubo: '#eef6ee',
  pared: { nucleo: '#3a3e4a', hall: '#5a6072', papel: '#6e4c2e', web: '#2f7a74', economia: '#3e6478', infografia: '#8a7050', desarrollo: '#4a4070', diseno: '#d8d8d0' },
  suelo: { nucleo: '#4a4c56', hall: '#6a6c74', papel: '#5a3e24', web: '#3a4a5c', economia: '#2e4078', infografia: '#5e5038', desarrollo: '#3c3460', diseno: '#8a8a92' },
  mesa: '#d8d0bc', mesaSh: '#a8a08a', mesaTop: '#f0ead8', metal: '#a8aab4', metalSh: '#6a6c76', oscuro: '#24222a',
  pantalla: '#1e3a5c', pantallaHi: '#8ec4ff', verde: '#4ae86a', rojo: '#d83a30', amarillo: '#f6dc5a', rosa: '#f49ab8',
  azulP: '#7ab8e8', verdeP: '#9ad46a', naranja: '#f4a040', papel: '#f4f0e4', papelSh: '#cfc6ae', madera: '#8c5631', maderaSh: '#623a1f',
  piel: '#e8b48c', cinta: '#eadfb4', cintaSh: '#b8a878',
};
const POS = [C.amarillo, C.verdeP, C.rosa, C.azulP, C.naranja];

export function peceraLimpia(art, G) {
  const { W, D, D2, SDX, FL, DT, deSuelo, estadoHerminia } = G;
  const corrido = (fn, dx) => (g, ...a) => { g.save(); g.translate(dx, 0); try { return fn(g, ...a); } finally { g.restore(); } };

  // ---------------------------------------------------------------- piezas
  function mesaPared(g, x, y, w, h, { top = C.mesaTop, body = C.mesa, sh = C.mesaSh, cajones = null } = {}) {
    sombra(g, x + w / 2, y + h, w / 2 + 3, 2);
    rect(g, x - 2, y - 1, w + 4, 4, L.ink); rect(g, x - 1, y, w + 2, 2, top);
    rect(g, x - 1, y + 3, w + 2, h - 3, L.ink); rect(g, x, y + 3, w, 7, body); rect(g, x, y + 9, w, 1, sh);
    rect(g, x, y + 3, 2, h - 3, body); rect(g, x + w - 2, y + 3, 2, h - 3, sh);
    rect(g, x + 2, y + 10, w - 4, h - 10, '#1a1820');
    if (cajones) { const dw = Math.min(14, w >> 1), dx = cajones === 'left' ? x + 2 : x + w - dw - 2; rect(g, dx, y + 10, dw, h - 10, body); rect(g, dx, y + 15, dw, 1, sh); rect(g, dx + (dw >> 1) - 1, y + 12, 3, 1, sh); }
  }
  function pantallita(g, x, y, w, h, tipo = 'texto', t = 0, seed = 1) {
    caja(g, x, y, w, h, C.oscuro, null);
    const sx = x + 2, sy = y + 2, sw = w - 4, sh = h - 5;
    const fondo = { texto: '#e8eef6', grafica: '#14284a', codigo: '#1a1430', apagada: '#16161c', salvapantallas: '#0a0a14' }[tipo] || C.pantalla;
    rect(g, sx, sy, sw, sh, fondo);
    if (tipo === 'texto') for (let i = 0; i < 3; i++) hline(g, sx + 1, sy + 1 + i * 2, sw - 2 - ((i + seed) % 3) * 2, '#6a7488');
    else if (tipo === 'grafica') for (let i = 0; i < 4; i++) { const bh = 1 + ((i * 3 + seed) % (sh - 1)); rect(g, sx + 1 + i * 3, sy + sh - bh, 2, bh, i % 2 ? C.pantallaHi : C.naranja); }
    else if (tipo === 'codigo') for (let i = 0; i < 3; i++) hline(g, sx + 1 + (i % 2) * 2, sy + 1 + i * 2, sw - 4 - ((i * seed) % 3), i === 1 ? '#c8a0ff' : C.verde);
    else if (tipo === 'salvapantallas') px(g, sx + ((Math.floor(t / 300) + seed * 3) % sw), sy + ((Math.floor(t / 500) + seed) % sh), C.pantallaHi);
    rect(g, x + (w >> 1) - 1, y + h, 3, 2, C.oscuro);
  }
  function sillaEspaldas(g, cx, by, { c = '#4a4c56', sh = '#34363e', chaqueta = null, giro = 0 } = {}) {
    sombra(g, cx + giro, by, 8, 2);
    rect(g, cx - 6, by - 3, 13, 2, L.ink); rect(g, cx - 1, by - 9, 2, 6, L.ink);
    caja(g, cx - 7 + giro, by - 12, 15, 4, sh, null);
    caja(g, cx - 6 + giro, by - 25, 13, 14, c, sh);
    if (chaqueta) { rect(g, cx - 7 + giro, by - 24, 15, 13, L.ink); rect(g, cx - 6 + giro, by - 23, 13, 11, chaqueta); rect(g, cx - 1 + giro, by - 23, 2, 11, '#00000030'); rect(g, cx - 7 + giro, by - 24, 15, 3, chaqueta); }
  }
  function espalda(g, cx, top, { pelo, ropa, cascos = false, capucha = false }) {
    // una persona de espaldas (figurantes de la guardia y el coro de Desarrollo): cabeza, cuello y hombros, sin cara
    polyC(g, [[cx - 8, top + 24], [cx - 8, top + 15], [cx - 5, top + 11], [cx + 5, top + 11], [cx + 8, top + 15], [cx + 8, top + 24]], ropa);
    rect(g, cx - 2, top + 9, 4, 3, '#d8a07a');
    if (capucha) { ellipse(g, cx, top + 12, 6, 3, L.ink); ellipse(g, cx, top + 12, 5, 2, sombraDe(ropa)); }
    ellipse(g, cx, top + 4, 6, 6, L.ink); ellipse(g, cx, top + 4, 5, 5, pelo);
    if (cascos) { rect(g, cx - 5, top - 2, 10, 1, L.ink); rect(g, cx - 7, top + 2, 3, 5, L.ink); rect(g, cx + 4, top + 2, 3, 5, L.ink); }
  }
  const microC = (g, t, cx, y, c) => kit.micro(g, t, cx, y, c, { align: 'center' });

  // ---------------------------------------------------------------- fondo: techo, paredes, suelos
  function techo(g) {
    rect(g, 0, 0, W, 14, C.techo); rect(g, 0, 13, W, 2, C.moldura); hline(g, 0, 15, W, L.ink);
    const dx = (x) => x + (x >= 680 ? D2 : D);
    for (const x of [190, 250, 326, 412, 500, 560, 620, 700, 760]) { rect(g, dx(x) - 1, 8, 32, 5, L.ink); rect(g, dx(x), 9, 30, 3, C.tubo); }
    for (const x of [388, 520]) { vline(g, x, 0, 9, '#6a6c74'); polyC(g, [[x - 6, 14], [x + 6, 14], [x + 3, 8], [x - 3, 8]], '#2e8a52'); hline(g, x - 4, 13, 9, '#fff2c0'); }
  }
  function paredes(g) {
    for (const z of PECERA_ZONAS) {
      const c = C.pared[z.id], w = z.x1 - z.x0;
      rect(g, z.x0, 16, w, FL - 16, c);
      rect(g, z.x0, 16, w, 3, sombraDe(c));
      if (z.id !== 'nucleo') {
        rect(g, z.x0, 70, w, FL - 74, sombraDe(c));                                       // zócalo alto, un tono
        if (z.depto) { rect(g, z.x0, 66, w, 2, kit.DEPTO[z.depto].c); }
        else { rect(g, z.x0, 66, w, 2, '#8a90a0'); }
      }
      rect(g, z.x0, FL - 4, w, 4, '#26242c'); hline(g, z.x0, FL, w, L.ink);
    }
  }
  function sombraDe(c) {
    const n = [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.8));
    return '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function suelos(g) {
    for (const z of PECERA_ZONAS) {
      const a = Math.round(deSuelo(z.x0, 144)), b = Math.round(deSuelo(z.x1, 144));
      poly(g, [[z.x0, FL + 1], [z.x1, FL + 1], [b, 144], [a, 144]], C.suelo[z.id]);
      if (z.x0 > 0) line(g, z.x0, FL + 1, a, 143, '#c4c8d4');                                // el canto de goma entre zonas
      for (const fy of [108, 128]) { const xa = Math.round(deSuelo(z.x0, fy)) + 1, xb = Math.round(deSuelo(z.x1, fy)); hline(g, xa, fy, xb - xa, sombraDe(C.suelo[z.id])); }   // juntas de las piezas grandes
    }
    rect(g, 0, FL + 1, W, 2, '#00000040');
    // la franja guía del vestíbulo de planta y, de cada acceso, la lengua del color de su destino
    const yA = FL + 7, yB = 117, x0 = 100, x1 = Z.papel.x1 - 30;
    poly(g, [[Math.round(deSuelo(x0, yB - 3)), yB - 3], [Math.round(deSuelo(x1, yB - 3)), yB - 3], [Math.round(deSuelo(x1, yB + 3)), yB + 3], [Math.round(deSuelo(x0, yB + 3)), yB + 3]], '#3a3c46');
    const lenguas = [[PECERA_PUERTAS.pecera_a_pajarera, kit.DEPTO.direccion.c], [PECERA_PUERTAS.pecera_a_office, kit.DEPTO.office.c],
      [[HATCH.x + SDX, HATCH.w], kit.DEPTO.papel.c], [PECERA_PUERTAS.pecera_a_catacumba, '#e2b444']];
    for (const [[x, w], c] of lenguas) {
      const a = x + 8, b = x + w - 8;
      poly(g, [[a, yA], [b, yA], [Math.round(deSuelo(b, yB - 4)), yB - 4], [Math.round(deSuelo(a, yB - 4)), yB - 4]], sombraDe(sombraDe(c)));
    }
    ellipse(g, 60, 126, 13, 5, '#c8a050'); ellipse(g, 60, 126, 12, 4, '#4a4c56'); kit.micro(g, 'P1', 60, 124, '#e0c070', { align: 'center' });
  }
  function pilastras(g) {
    for (const z of PECERA_ZONAS) if (z.x0 > 0) { const x = z.x0 - 3; rect(g, x - 1, 16, 8, FL - 16, L.ink); rect(g, x, 16, 6, FL - 16, '#8a8c96'); rect(g, x + 4, 16, 2, FL - 16, '#6a6c76'); }
  }
  function rotulos(g) {
    for (const z of PECERA_ZONAS) if (z.rotulo) rotuloZona(g, (z.x0 + z.x1) / 2, 15, z.depto, { texto: z.rotulo, colgado: 15, ...(z.id === 'diseno' ? { fondo: '#2a2c36', color: '#f6f6f2' } : {}) });
  }

  // ---------------------------------------------------------------- vestíbulo de planta y zona de papel
  const HUECO_Y = 40;
  function placaHueco(g, cx, room, o = {}) { const w = kit.placaSalaW(room, o); placaSala(g, Math.round(cx - w / 2), 16, room, o); }
  function huecoDespachos(g) {
    // DESPACHOS: frente de cristal; dentro, el nogal cálido, la pared de pósits, el sofá blanco y, al fondo, la puerta de
    // la Sala de Reuniones con su piloto verde
    const [x, w] = PECERA_PUERTAS.pecera_a_pajarera, y = HUECO_Y, h = FL - y;
    rect(g, x - 4, y - 4, w + 8, h + 4, L.ink); rect(g, x - 3, y - 3, w + 6, h + 3, '#a89464');
    rect(g, x, y, w, h, '#5a3c28'); rect(g, x, y + h - 12, w, 12, '#3a2a1e');
    caja(g, x + 4, y + 6, 22, 16, C.papel, null);
    for (let i = 0; i < 8; i++) rect(g, x + 6 + (i % 4) * 5, y + 8 + (i >> 2) * 6, 4, 4, POS[(i * 3) % 4]);
    caja(g, x + w - 19, y + 13, 15, h - 24, '#2a1c10', null); px(g, x + w - 8, y + 18, C.verde);
    caja(g, x + 5, y + h - 25, 28, 15, '#f2eee6', '#cfc8b8');                                     // el sofá blanco
    rect(g, x, y + 26, w, 3, '#dceaf4');                                                         // la banda esmerilada
    vline(g, x + (w >> 1), y, h, L.ink); rect(g, x + (w >> 1) - 4, y + 22, 2, 14, '#e2b444'); rect(g, x + (w >> 1) + 3, y + 22, 2, 14, '#e2b444');
    umbral(g, x - 2, FL + 1, w + 4, 6, kit.DEPTO.direccion.c);
    placaHueco(g, x + w / 2, 'pajarera', { sub: 'SALA DE REUNIONES >' });
  }
  function huecoVending(g) {
    // VENDING: arco abierto; se ven el azulejo, la máquina de vending y Gertrudis con su LCD verde
    const [x, w] = PECERA_PUERTAS.pecera_a_office, y = HUECO_Y, h = FL - y, r = 10;
    rect(g, x - 5, y - 5 + r, w + 10, h + 5 - r, L.ink); ellipse(g, x + w / 2, y + r, w / 2 + 5, r + 5, L.ink);
    rect(g, x - 4, y - 4 + r, w + 8, h + 4 - r, '#a4a6ae'); ellipse(g, x + w / 2, y + r, w / 2 + 4, r + 4, '#a4a6ae');
    rect(g, x, y + r, w, h - r, '#ece4c4'); ellipse(g, x + w / 2, y + r, w / 2, r, '#ece4c4');
    rect(g, x, y + 24, w, 2, kit.DEPTO.office.c); rect(g, x, y + h - 10, w, 10, '#8a7a5a');
    caja(g, x + 4, y + 10, 19, h - 12, '#c82c34', '#8a1a22'); rect(g, x + 7, y + 14, 11, h - 26, '#24303e');
    for (let k = 0; k < 4; k++) rect(g, x + 8 + (k % 2) * 5, y + 16 + (k >> 1) * 8, 3, 3, [C.amarillo, C.verdeP, C.rosa, C.azulP][k]);
    caja(g, x + w - 22, y + 18, 17, h - 20, '#c8ccd4', '#8c909c'); rect(g, x + w - 19, y + 22, 11, 4, '#0a1a0c');
    for (let i = 0; i < 4; i++) rect(g, x + w - 18 + i * 2, y + 23, 1, 2, '#39ff14');
    umbral(g, x - 2, FL + 1, w + 4, 6, kit.DEPTO.office.c);
    placaHueco(g, x + w / 2, 'office');
  }
  function zonaPapel(g) {
    // la Secretaría: el cartel, el ventanuco con su marco y el alféizar, y la cajonera de archivadores
    const hx = HATCH.x + SDX, hy = HATCH.y, hw = HATCH.w, hh = HATCH.h;
    const [cx, cy] = [CARTEL_LADO[0] + SDX, CARTEL_LADO[1]], cw = 46, ch = 21;
    caja(g, cx, cy, cw, ch, C.papel, C.papelSh, { ink: C.rojo });
    microC(g, 'EL MATERIAL', cx + (cw >> 1), cy + 3, L.ink); microC(g, 'NO SE PIDE.', cx + (cw >> 1), cy + 9, L.ink); microC(g, 'SE MERECE.', cx + (cw >> 1), cy + 14, C.rojo);
    caja(g, hx - 3, hy - 3, hw + 6, hh + 9, '#8a8c96', '#6a6c76');
    rect(g, hx, hy, hw, hh, '#14201a');
    for (let sy = hy + 2; sy < hy + hh - 4; sy += 6) { rect(g, hx, sy + 4, hw, 1, '#3a3c46'); for (let k = 0; k < 6; k++) rect(g, hx + 2 + k * 6, sy, 4, 4, ['#8c5631', '#2e7a4a', '#cfc6ae', '#a83030'][(k + sy) % 4]); }
    caja(g, hx - 4, hy + hh, hw + 8, 5, '#a86c3e', '#7a4a28');
    const x = 88 + SDX, y = 66, w = 42;                                                          // la cajonera
    caja(g, x, y + 2, w, FL - y - 2, '#a86c3e', '#7a4a28', { sd: 2 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const px0 = x + 3 + i * 19, py0 = y + 6 + j * 12; rect(g, px0, py0, 17, 10, '#7a4a28'); rect(g, px0 + 1, py0 + 1, 15, 8, '#a86c3e'); rect(g, px0 + 2, py0 + 2, 5, 3, C.papel); rect(g, px0 + 7, py0 + 5, 4, 1, '#6a6c76'); }
    rect(g, x - 1, y, w + 2, 3, '#a8aab4');
    { const sub = 'DE REDACCIÓN', w2 = kit.placaW('SECRETARÍA', { sinPlanta: true, sub }); placa(g, Math.round(hx + hw / 2 - w2 / 2), 16, 'SECRETARÍA', { sinPlanta: true, sub, depto: 'papel' }); }
    // la PUERTA DOBLE abierta a la Redacción de papel: al otro lado, el ocre de la pared, las galeradas y la lámpara
    const [px0, pw] = PECERA_PUERTAS.pecera_a_catacumba, py = HUECO_Y, ph = FL - py;
    rect(g, px0 - 4, py - 4, pw + 8, ph + 4, L.ink); rect(g, px0 - 3, py - 3, pw + 6, ph + 3, '#8c5631');
    rect(g, px0, py, pw, ph, '#c29a58'); rect(g, px0, py + ph - 22, pw, 8, '#2f5c42'); rect(g, px0, py + ph - 14, pw, 14, '#744628');
    for (let k = 0; k < 6; k++) { const gx = px0 + 8 + k * 8; caja(g, gx, py + 4, 6, 13 + (k % 3) * 2, '#f3ead0', null); hline(g, gx + 1, py + 10, 4, '#cc2c20'); }
    caja(g, px0 + 12, py + 33, 30, 5, '#a86c3e', null); polyC(g, [[px0 + 21, py + 33], [px0 + 31, py + 33], [px0 + 29, py + 28], [px0 + 23, py + 28]], '#2e8a52');
    for (const lx of [px0, px0 + pw - 6]) { rect(g, lx, py, 6, ph, '#8c5631'); rect(g, lx + 1, py + 8, 4, 12, '#c8a870'); vline(g, lx + (lx === px0 ? 5 : 0), py, ph, L.ink); }
    umbral(g, px0 - 4, FL + 1, pw + 8, 7, '#e2b444');
    placaHueco(g, px0 + pw / 2, 'catacumba');
  }

  // ---------------------------------------------------------------- de Web a Desarrollo (coordenadas de 800 px)
  function web(g) {
    rect(g, 222, 64, 8, 4, C.metalSh);                                                           // soporte de la pantalla
    caja(g, 186, 88, 18, 5, C.papel, null);                                                     // la regleta del zócalo
    mesaPared(g, 218, DT, 36, 18);
    sillaEspaldas(g, 227, 104, { chaqueta: '#2a3a6a' });
    sillaEspaldas(g, 245, 105, { chaqueta: '#6a7038', giro: 1 });
    mesaPared(g, 254, DT, 30, 18);
    mesaPared(g, 285, DT, 22, 18, { cajones: 'right' });                                        // la mesa de Yoli: tres monitores
    for (let i = 0; i < 3; i++) { const mx = 285 + i * 7; caja(g, mx, DT - 12, 7, 9, C.oscuro, null); rect(g, mx + 1, DT - 11, 5, 6, [C.pantallaHi, C.verde, '#e05a5a'][i]); }
    caja(g, 286, DT - 21, 11, 8, C.rosa, null); kit.micro(g, 'KW', 288, DT - 19, L.ink);
    rect(g, 302, DT - 5, 2, 5, C.azulP);                                                         // el colirio
    caja(g, 286, 47, 18, 16, '#ffffff', C.papelSh);                                              // la lista «TOP»
    microC(g, 'TOP', 295, 48, C.rojo);
    for (let i = 0; i < 3; i++) { px(g, 288, 55 + i * 3, L.ink); hline(g, 290, 55 + i * 3, 12 - i * 3, '#8a8c96'); }
  }
  function economia(g) {
    mesaPared(g, 314, DT, 32, 18, { cajones: 'right' });                                        // la mesa de Bruno (sin silla)
    mesaPared(g, 348, DT, 32, 18, { cajones: 'left' });                                         // la de Ramírez, con su monitor apagado
    pantallita(g, 352, 62, 20, 15, 'apagada');
    for (let i = 0; i < 3; i++) rect(g, 374 - (i & 1), DT - 2 - i * 2, 4, 2, i % 2 ? C.papelSh : C.papel);
    caja(g, 336, 86, 7, 8, '#8a8c96', null);                                                     // papelera
    planta(g, 384, 94, { h: 18 });
  }
  function infografia(g) {
    caja(g, 392, 36, 26, 20, '#ffffff', null, { ink: C.madera });                                 // el póster de quesitos
    ellipse(g, 401, 46, 7, 7, '#e8a030'); poly(g, [[401, 46], [408, 46], [408, 39], [401, 39]], '#3aa0a0'); poly(g, [[401, 46], [401, 53], [394, 53]], '#e05a5a');
    for (let i = 0; i < 3; i++) rect(g, 410, 40 + i * 5, 6, 3, ['#e8a030', '#3aa0a0', '#e05a5a'][i]);
    mesaPared(g, 444, 82, 34, 15, { top: '#c8ccd4', body: C.metal, sh: C.metalSh });
    sillaEspaldas(g, 452, 104, { chaqueta: '#b07840', giro: -1 });
    sillaEspaldas(g, 470, 104, { chaqueta: '#2a2a30', giro: 1 });
  }
  function desarrollo(g) {
    mesaPared(g, 602, DT, 76, 18, { top: '#c8ccd4', body: C.metal, sh: C.metalSh });
    for (const [mx, s] of [[618, 1], [636, 2], [654, 3]]) pantallita(g, mx, DT - 15, 15, 13, 'codigo', 0, s);
    rect(g, 670, DT - 9, 5, 9, L.ink); rect(g, 671, DT - 8, 3, 7, '#c0c4cc'); px(g, 672, DT - 5, C.rojo);   // el termo de Anselmo
    rect(g, 659, 52, 4, 6, C.metalSh);
  }
  function diseno(g) {
    planta(g, 719, 99, { h: 22, maceta: '#f0f0ea' });
    // la mesa blanca de Valentín, impecable (el monitor, en `animate`)
    const x = 722, y = DT, w = 36;
    sombra(g, x + w / 2, 99, w / 2 + 3, 2);
    for (const lx of [x + 1, x + w - 3]) { rect(g, lx - 1, y + 3, 4, 17, L.ink); rect(g, lx, y + 4, 2, 15, '#c8cad2'); }
    caja(g, x - 2, y - 1, w + 4, 5, '#fbfbf6', '#d8d8d0');
    caja(g, x + w - 14, y + 5, 11, 13, '#ecece6', '#c8c8c0');
  }
  function rincon(g) {
    // el rincón de Desarrollo: el póster «FUNCIONA EN MI MÁQUINA» y la pizarrita «DÍAS SIN CAÍDAS: 0» (con el patito)
    const x = 1095, y = 21, w = 48, h = 26;
    caja(g, x, y, w, h, '#5e5084', '#4a3e6a');
    microC(g, 'FUNCIONA', x + w / 2, y + 3, '#e0d8f4'); microC(g, 'EN MI', x + w / 2, y + 10, '#e0d8f4'); microC(g, 'MÁQUINA', x + w / 2, y + 17, '#f0d070');
    const bx = 1098, by = 70, bw = 46, bh = 18;
    rect(g, bx + 4, by + bh, 2, FL - by - bh, C.metalSh); rect(g, bx + bw - 6, by + bh, 2, FL - by - bh, C.metalSh);
    caja(g, bx, by, bw, bh, '#e8e8e0', '#c0c0b8');
    kit.micro(g, 'DÍAS SIN', bx + 3, by + 3, '#3a3a48'); kit.micro(g, 'CAÍDAS:', bx + 3, by + 10, '#3a3a48'); label(g, '0', bx + bw - 9, by + 5, '#c83a30');
    ellipse(g, 1104, by - 3, 4, 3, L.ink); ellipse(g, 1104, by - 3, 3, 2, '#f0d040'); ellipse(g, 1107, by - 7, 3, 3, L.ink); ellipse(g, 1107, by - 7, 2, 2, '#f0d040'); rect(g, 1110, by - 7, 2, 1, '#e07830');
  }
  function navidad(g) {
    espumillon(g, 330, 362, 33, { sag: 5 });
    espumillon(g, 412, 470, 36, { sag: 3 });
    bola(g, 553, 31, '#3a6ad0', 4);
    espumillon(g, 640, 676, 13, { sag: 3 });
    espumillon(g, 744, 800, 13, { sag: 4, c: '#e0403a', sh: '#9a2020' });
    espumillon(g, 1092, 1150, 15, { sag: 5, hueco: 3 });
  }
  function dibujarSala(g) {
    rect(g, 0, 0, W, 144, C.techo);
    techo(g); paredes(g); suelos(g);
    nucleo(g, 'pecera', FL, { sinSuelo: true, sinPared: true });
    huecoDespachos(g); huecoVending(g); zonaPapel(g);
    corrido((gg) => { web(gg); economia(gg); infografia(gg); desarrollo(gg); }, D)(g);
    corrido(diseno, D2)(g);
    rincon(g);
    pilastras(g); rotulos(g); navidad(g);
  }
  function frente(g) {
    // primer plano: el gran ficus del vestíbulo de planta (silueta de tres tonos) y el canto de una mesa de Desarrollo
    const x = 336, y = 144;
    for (const [dx, dy, rx, ry] of [[-10, -22, 6, 5], [8, -24, 6, 5], [-2, -28, 5, 4], [-14, -16, 5, 3], [13, -17, 5, 3]]) { ellipse(g, x + dx, y + dy, rx + 1, ry + 1, L.ink); ellipse(g, x + dx, y + dy, rx, ry, '#1e4a2a'); }
    polyC(g, [[x - 11, y - 14], [x + 11, y - 14], [x + 9, y], [x - 9, y]], '#2a2c36');
    corrido((gg) => { polyC(gg, [[514, 134], [588, 134], [592, 145], [510, 145]], '#24202e'); caja(gg, 540, 130, 22, 5, '#3a3650', null); }, D)(g);
  }

  // ---------------------------------------------------------------- objetos (coordenadas de su dibujo original)
  function metricas(g, view, t) {
    const x = 178, y = 31, w = 96, h = 30, st = view.state;
    const off = !!view.flag('cms_vivo') || st === 'negra', viral = !off && (st === 'viral' || st === 'viral_baja');
    caja(g, x - 3, y - 3, w + 6, h + 14, C.oscuro, null);
    caja(g, x + 5, y + h + 1, 87, 8, '#cfc6ae', null); microC(g, 'PANTALLA DE MÉTRICAS', x + 48, y + h + 2, L.ink);
    if (off) { rect(g, x, y, w, h, '#14141c'); px(g, x + w - 3, y + h - 3, C.rojo); return; }
    rect(g, x, y, w, h, '#16306a');
    kit.micro(g, 'LECTORES CONCURRENTES', x + 3, y + 2, '#c8e0ff');
    const n = viral ? (st === 'viral' ? ['1', '1', '.', '3', '0', '2'] : ['1', '1', '.', '2', String(8 - (Math.floor(t / 2000) % 6))])
      : ['3', '.', '4', '1', String(8 - (Math.floor(t / 1000) % 3 === 0 ? 1 : 0))];
    if (viral) { const cx = x + 44, cy = y + 7; caja(g, cx, cy + 1, 7, 8, '#f4f0e8', null); rect(g, cx + 7, cy + 3, 2, 4, '#f4f0e8'); }
    let nx = x + 4; n.forEach(ch => { label(g, ch, nx, y + 6, '#fff4c8'); nx += ch === '.' ? 3 : 7; });
    kit.micro(g, 'EN DIRECTO', x + w - 4, y + 11, C.verde, { align: 'right' });
    const gx = x + 4, gy = y + 18, gw = w - 8, gh = 10;
    rect(g, gx, gy, gw, gh, '#0e1e44');
    const k = Math.floor(t / 1000);
    let prev = gy + 1;
    for (let i = 0; i < gw; i++) {
      const base = gy + 1 + (i / gw) * (gh - 4), ruido = ((Math.sin((i + k) * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const yy = Math.max(gy, Math.min(gy + gh - 1, Math.round(base + (ruido - 0.5) * 2.2)));
      rect(g, gx + i, Math.min(yy, prev), 1, Math.abs(yy - prev) + 1, '#ff5a48'); prev = yy;
    }
    if ((Math.floor(t / 500) & 1) === 0) rect(g, x + w - 6, y + 2, 3, 3, '#ff3a30');
  }
  function enchufe(g, view) {
    const pulled = !!view.flag('cms_vivo'), sx = 192, sy = 88;
    caja(g, sx, sy, 7, 5, '#ffffff', null); px(g, sx + 2, sy + 2, L.ink); px(g, sx + 4, sy + 2, L.ink);
    caja(g, sx - 4, sy + 1, 4, 4, C.papel, null);
    if (!pulled) { rect(g, sx + 3, 69, 2, sy - 69, L.ink); caja(g, sx + 1, sy - 1, 5, 5, '#3a3a44', null); px(g, sx + 6, sy - 3, C.verde); }
    else { rect(g, sx + 3, 69, 2, 8, L.ink); line(g, sx + 4, 77, sx + 16, 98, L.ink, 2); caja(g, sx + 14, 97, 5, 4, '#3a3a44', null); px(g, sx + 6, sy - 3, C.rojo); }
    const tx = 174, ty = 73, tw = 46, th = 14;                                                  // la cinta «NO / DESENCHUFAR»
    caja(g, tx, ty, tw, th, C.cinta, C.cintaSh);
    if (pulled) line(g, tx + 2, ty + th - 2, tx + tw - 3, ty + 1, C.cintaSh);
    label(g, 'NO', tx + (tw >> 1), ty - 2, C.rojo, { align: 'center' });
    kit.micro(g, 'DESENCHUFAR', tx + 2, ty + 8, '#b02020');
  }
  function arbol(g, view, t) {
    // el árbol de plástico: maceta forrada, tres pisos de verde plano, la estrella torcida, el espumillón y las luces
    const x = 158, base = 97, pant = view.objState ? view.objState('pantalla_metricas') : null, st = view.state;
    let on = !view.flag('cms_vivo') && pant !== 'negra' && st !== 'apagado';
    if (on && st === 'parpadea') on = (Math.floor((t || 0) / 140) % 3) !== 0;
    sombra(g, x, base + 1, 9, 2);
    caja(g, x - 6, base - 8, 13, 8, '#c83030', '#8a1a1a'); vline(g, x, base - 7, 6, '#e2b444');
    rect(g, x - 1, base - 11, 3, 3, '#6a4026');
    for (const [yb, hw, h] of [[base - 10, 9, 8], [base - 17, 7, 7], [base - 23, 5, 6], [base - 28, 3, 5]]) {
      polyC(g, [[x - hw, yb], [x + hw + 1, yb], [x + 1, yb - h], [x, yb - h]], '#2e8a3e');
      rect(g, x + 1, yb - h + 2, Math.max(1, hw - 1), h - 2, '#226a30');
    }
    polyC(g, [[x - 2, base - 34], [x + 3, base - 35], [x + 2, base - 30], [x - 1, base - 30]], '#f0c830');
    for (let xx = -7; xx <= 7; xx++) if (Math.abs(xx - 3) > 1) px(g, x + xx, base - 14 + Math.round(Math.sin((xx + 7) / 14 * Math.PI) * 2), (xx & 1) ? '#e2b444' : '#a37e1e');
    rect(g, x - 4, base - 13, 2, 2, '#c83030'); rect(g, x + 5, base - 19, 2, 2, '#3a6ad0');
    const luces = [[-7, -11], [-2, -10], [3, -11], [7, -11], [-5, -16], [0, -17], [5, -16], [-3, -21], [2, -22], [-1, -26], [2, -27]];
    const COL = ['#ff5a48', '#ffd860', '#8ec4ff', '#7cf08a'], fase = Math.floor((t || 0) / 700) & 1;
    luces.forEach(([dx, dy], i) => { const lit = on && ((i & 1) === fase || i % 3 === 0); px(g, x + dx, base + dy, lit ? COL[i % 4] : '#1a2a1e'); });
    hline(g, x + 7, base - 3, 2, L.ink);
    for (let xx = x + 9; xx < 191; xx++) px(g, xx, Math.max(91, base - 3 - Math.round((xx - x - 9) * 0.16)), L.ink);
  }
  function cuadrante(g, view) {
    const x = 178, y = 14, w = 48, h = 15;
    const titulator = !!view.flag('acto_2_iniciado') && !view.flag('ruben_libre'), reyes = !!view.flag('pecera_reyes_brais');
    caja(g, x, y, w, h, '#ffffff', null, { ink: C.madera }); rect(g, x + 1, y + 1, w - 2, 1, C.rojo);
    vline(g, x + (w >> 1), y + 2, h - 3, C.papelSh); hline(g, x + 2, y + 8, w - 4, C.papelSh);
    [[x + 3, y + 3], [x + 26, y + 3], [x + 3, y + 9], [x + 26, y + 9]].forEach(([cx, cy], i) => {
      if (titulator) { rect(g, cx - 1, cy - 1, 21, 6, C.rosa); microC(g, 'T3000', cx + 9, cy, L.ink); }
      else if (i === 3 && reyes) kit.micro(g, 'BRAIS', cx, cy, C.rojo);
      else kit.micro(g, 'BRUNO', cx, cy, L.ink);
    });
  }
  function monitorYoli(g, view, t) {
    const st = view.state;
    if (st !== 'publicado' && st !== 'guardando') return;
    const x = 262, y = 64, w = 40, h = 8, ok = st === 'publicado';
    caja(g, x - 1, y - 1, w + 2, h + 2, ok ? '#0c2a12' : '#2a200a', null);
    microC(g, ok ? 'PUBLICADO' : 'GUARDANDO', x + (w >> 1), y + 2, ok ? '#7aff7a' : '#ffc83a');
    if (!ok && (Math.floor(t / 400) & 1)) px(g, x + w - 3, y + h - 2, '#ffc83a');
  }
  function figurantes(g, view, t) {
    [{ cx: 262, pelo: '#5a3a22', ropa: '#7a7c86', y: 62 }, { cx: 277, pelo: '#2a2228', ropa: '#8a3040', y: 63 }].forEach((s, i) => {
      sillaEspaldas(g, s.cx, 104);
      espalda(g, s.cx, s.y, s);
      const k = Math.floor(t / (110 + i * 40)) % 4;
      rect(g, s.cx - 9 + (k & 1), s.y + 19, 2, 2, C.piel); rect(g, s.cx + 7 + ((k >> 1) & 1), s.y + 19, 2, 2, C.piel);
    });
  }
  function ordenadorBruno(g, view) {
    const on = !!view.flag('silla_libre');
    const s = pantallitaGrande(g, 318, 60, 24, 16, on ? '#2a5aa8' : '#0e2a14');
    if (on) { for (let i = 0; i < 3; i++) hline(g, s.x + 1, s.y + 2 + i * 3, s.w - 3 - i * 2, '#dce8ff'); } else for (let i = 0; i < 3; i++) hline(g, s.x + 1, s.y + 2 + i * 3, s.w - 4 - (i % 2) * 4, C.verde);
    caja(g, 322, DT - 2, 18, 3, '#e8e4d8', null);                                                 // el teclado
    caja(g, 312, 45, 35, 14, C.amarillo, '#c8a83a');                                               // el pósit «BRUNO / PELLIZCO»
    microC(g, 'BRUNO', 330, 46, L.ink); microC(g, 'PELLIZCO', 330, 53, C.rojo);
    if (!on) for (const [dx, dy] of [[-5, 0], [5, 0], [0, -2], [-3, 3], [3, 3]]) rect(g, 330 + dx, 110 + dy, 2, 1, '#1a2232');
  }
  function pantallitaGrande(g, x, y, w, h, fondo) {
    caja(g, x, y, w, h, '#d8d0bc', '#a8a08a'); rect(g, x + 2, y + 2, w - 4, h - 5, fondo);
    rect(g, x + (w >> 1) - 3, y + h, 6, 2, '#a8a08a');
    return { x: x + 2, y: y + 2, w: w - 4, h: h - 5 };
  }
  function sillaRamirez(g, view) {
    if (view.flag('silla_libre')) sillaEspaldas(g, 332, 112, { c: '#6a6c76', sh: '#4a4c56' });
    else sillaEspaldas(g, 364, 112, { c: '#6a6c76', sh: '#4a4c56', giro: -1 });
  }
  function chaqueta(g) {
    const top = 112 - 25 + 1;
    rect(g, 356, top - 1, 17, 16, L.ink); rect(g, 357, top, 15, 14, '#c8b088'); rect(g, 357, top, 15, 3, '#d8c49c'); rect(g, 364, top + 3, 1, 11, '#a08a68');
    rect(g, 367, top + 6, 3, 3, '#ffffff'); px(g, 368, top + 7, C.rojo);                          // el sobre de azúcar
  }
  function taza(g) {
    const x = 370, y = 67;
    caja(g, x, y, 8, 10, '#f4f0e4', '#cfc6ae'); rect(g, x + 8, y + 2, 2, 4, L.ink);
    rect(g, x + 1, y + 1, 6, 1, '#5a3a20'); rect(g, x + 2, y + 5, 3, 2, C.rojo);
    px(g, x + 3, y - 3, L.ink); px(g, x + 2, y - 4, '#a8aab4'); px(g, x + 4, y - 4, '#a8aab4');      // la mosca
  }
  function mesaDibujo(g) {
    const x = 390, y = 64;
    sombra(g, x + 17, FL + 3, 19, 2);
    line(g, x + 4, y + 16, x + 2, FL + 2, C.metalSh, 2); line(g, x + 30, y + 16, x + 32, FL + 2, C.metalSh, 2);
    polyC(g, [[x + 2, y + 2], [x + 34, y], [x + 36, y + 14], [x, y + 17]], '#fbf8ee');
    for (let i = 0; i < 5; i++) rect(g, x + 6 + i * 5, y + 13 - i * 2, 3, 2 + i * 2, ['#3aa0a0', '#e8a030', '#e05a5a', '#e8a030', '#3aa0a0'][i]);
    rect(g, x + 4, y + 7, 15, 2, '#ffffff');                                                     // la marca limpia de la regla
    const lx = x + 36, ly = y + 2;                                                                // el flexo
    line(g, lx, ly + 12, lx + 2, ly - 4, C.metalSh, 2); polyC(g, [[lx - 2, ly - 8], [lx + 6, ly - 6], [lx + 4, ly - 1], [lx - 3, ly - 3]], '#e2b444');
  }
  function rosconGuardia(g) { const { x, y } = G.ROSCON_GUARDIA; rosconCaja(g, x, y - 1, { w: 12, h: 6 }); }
  function rosconInfo(g) {
    const { x, y } = G.ROSCON_INFO;
    rect(g, x, y + 4, 12, 2, C.papel);
    ellipse(g, x + 6, y + 2, 6, 3, L.ink); ellipse(g, x + 6, y + 2, 5, 2, '#d49a48'); rect(g, x + 5, y + 1, 2, 1, '#8a5a28');
    px(g, x + 3, y + 1, C.rojo); px(g, x + 9, y + 1, '#3aa040'); px(g, x + 6, y, '#ffffff');
  }
  function herminia(g, view, t) {
    const sx = 443, sy = 58, sw = 36, sh = 22, st = estadoHerminia(view);
    caja(g, sx, sy, sw, sh, '#a8aab4', '#7a7c86'); rect(g, sx + 2, sy + 2, sw - 4, sh - 5, '#1a1820');
    const k = Math.floor(t / 400) % 6;
    for (let i = 0; i < 6; i++) { const hh = i <= k ? 2 + i : 1; rect(g, sx + 4 + i * 5, sy + sh - 4 - hh, 3, hh, i <= k ? '#ff8c3c' : '#4a4c56'); }
    polyC(g, [[sx - 1, sy + sh - 1], [sx + sw + 1, sy + sh - 1], [sx + sw + 3, sy + sh + 3], [sx - 3, sy + sh + 3]], '#c8cad2');
    caja(g, sx - 3, sy - 5, sw + 6, 8, '#ff8c3c', null); microC(g, 'INFOGRAFÍA', sx + (sw >> 1), sy - 3, L.ink);
    if (st === 'anexionada') { caja(g, sx - 1, sy - 5, sw + 2, 8, '#7FFFD4', null); microC(g, 'DESARROLLO', sx + (sw >> 1), sy - 3, '#10302a'); }
    const tira = (x0, y0, x1, y1) => { line(g, x0, y0, x1, y1, C.cinta, 3); line(g, x0, y0 + 2, x1, y1 + 2, C.cintaSh); };
    if (st === 'cinta_1') tira(sx - 1, sy + 4, sx + sw, sy + sh - 4);
    else if (st === 'cinta_2') { tira(sx - 1, sy + 4, sx + sw, sy + sh - 4); tira(sx - 1, sy + sh - 5, sx + sw, sy + 3); }
    else if (st === 'paquete') {
      caja(g, sx - 3, sy - 2, sw + 6, sh + 5, C.cinta, C.cintaSh);
      for (let yy = sy + 2; yy < sy + sh + 2; yy += 4) hline(g, sx - 2, yy, sw + 4, C.cintaSh);
      const hx = sx + 22, hy = sy + 12; rect(g, hx, hy, 4, 3, '#1a1820'); px(g, hx + 1 + (k & 1), hy + 1, '#ff8c3c');
      microC(g, 'PENDIENTE', sx + (sw >> 1), sy + 3, C.rojo);
    }
    if (st !== 'paquete') { const ix = sx + sw - 11, iy = sy + 2; caja(g, ix, iy, 10, 7, '#ffffff', null); kit.micro(g, 'IA', ix + 2, iy + 1, C.rojo); }
  }
  function mesaGuardia(g) {
    const x = 594, y = 90, w = 24, h = 14;
    mesaPared(g, x, y, w, h, { top: '#c8ccd4', body: C.metal, sh: C.metalSh });
    caja(g, x + 4, y - 9, 12, 9, '#4a4c56', null); rect(g, x + 5, y - 8, 10, 6, '#14141c');
    rosconCaja(g, x + 12, y - 6, { w: 11, h: 5 });
    sillaEspaldas(g, x + 12, y + 22);
    caja(g, x + 7, y + 1, 11, 7, C.amarillo, null); kit.micro(g, 'G', x + 8, y + 2, L.ink); hline(g, x + 12, y + 3, 5, L.ink);
  }
  function cartelFrontera(g) {
    const x = 458, y = 36, w = 30, h = 15;
    caja(g, x, y, w, h, '#ffffff', null, { ink: C.rojo });
    microC(g, 'SOLO', x + 15, y + 2, C.rojo); microC(g, 'CÓDIGO', x + 15, y + 8, C.rojo);
    rect(g, x - 2, y - 1, 6, 2, C.cinta); rect(g, x + w - 4, y - 1, 6, 2, C.cinta);
  }
  function frontera(g, view) {
    const dS = (xb, y) => deSuelo(xb + D, y) - D;
    if (view.flag('infografia_integrada')) { for (let y = FL + 2; y < 144; y += 3) { const xx = Math.round(dS(480, y)); rect(g, xx, y, 2 + Math.floor((y - FL) / 22), 1, '#7a6e5a'); } return; }
    // la cinta de carrocero, recta, en el suelo: una tira lisa con su borde oscuro
    for (let y = FL + 1; y < 144; y++) { const xx = Math.round(dS(480, y)), w = 2 + Math.round((y - FL) / 22); rect(g, xx, y, w, 1, C.cinta); px(g, xx + w, y, '#3a3428'); }
  }
  function rotulador(g, text, x, y) {
    let cx = x;
    [...String(text)].forEach((ch, i) => { const dy = (i * 7 + 3) % 5 === 0 ? 1 : (i % 4 === 2 ? -1 : 0); kit.micro(g, ch, cx, y + dy, '#d8202a'); cx += kit.microW(ch) + (ch === ' ' ? 2 : 1); });
  }
  function kanban(g, view) {
    const x = 490, y = 34, w = 102, h = 48;
    sombra(g, x + w / 2, 106, w / 2 + 2, 2);
    for (const lx of [x + 6, x + w - 8]) { rect(g, lx - 1, y + h, 4, 104 - (y + h), L.ink); rect(g, lx, y + h, 2, 104 - (y + h), C.metal); rect(g, lx - 5, 102, 12, 2, C.metalSh); }
    caja(g, x - 3, y - 3, w + 6, h + 6, C.metal, C.metalSh); rect(g, x, y, w, h, '#f4f6f8');
    const cols = [['POR', 'HACER', '#7ab8e8'], ['EN', 'CURSO', '#f0c850'], ['BLOQ.', '', '#f07a6a'], ['HECHO', '', '#9ad46a'], ['HECHO', 'NO', '#b48ce0']];
    cols.forEach(([a, b, c], i) => {
      const cx = x + i * 20 + 1;
      rect(g, cx, y + 1, 19, 12, c); if (i > 0) vline(g, cx - 1, y + 1, h - 2, '#c8cad2');
      kit.micro(g, a, cx + Math.floor((19 - kit.microW(a)) / 2), y + 2, kit.INK);
      if (b) kit.micro(g, b, cx + Math.floor((19 - kit.microW(b)) / 2), y + 7, i === 4 ? '#ffffff' : kit.INK);
      if (i === 4) hline(g, cx + 1, y + 4, 18, '#ffffff');
    });
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
      if (i === 0 && k < 2) continue;
      const px0 = x + i * 20 + 3 + ((i * 2 + k) % 3), py0 = y + 15 + k * 10 + ((i + k) & 1);
      caja(g, px0, py0, 13, 8, POS[(i + k) % 5], null);
    }
    const desc = !!view.flag('posit_descopeado');
    const MAL = { mal_0: 'DESPEDIDOS', mal_1: 'HECHO (DE VERDAD)', mal_2: 'FIRMAR EN PAPEL' };
    const nueva = MAL[view.state] || (desc ? 'SALIDA EN VALOR' : null);
    const ly = y + h + 2, lh = 17;
    if (nueva) {
      caja(g, x - 3, ly - 2, w + 6, lh + 4, C.metal, C.metalSh); rect(g, x, ly, w, lh, '#f4f6f8');
      rotulador(g, nueva, x + 3, ly + 2);
      if (desc && !MAL[view.state]) kit.micro(g, 'patrocina: Comercial', x + 2, ly + 10, '#9a8a90');
    }
    const [rx, ry] = desc ? [x + 82, ly - 1] : [x + 1, y + 15];                                     // «BAJA / BRAIS»
    caja(g, rx, ry, 19, 19, C.rosa, '#c0607e'); kit.micro(g, 'BAJA', rx + 2, ry + 4, kit.INK); kit.micro(g, 'BRAIS', rx, ry + 10, '#b02020');
    if (view.flag('album_validado')) { caja(g, rx + 12, ry - 4, 8, 7, '#ffffff', null); rect(g, rx + 14, ry - 2, 4, 3, '#4a5a78'); px(g, rx + 15, ry - 2, '#f2dcd0'); }
    const qx = x + 82, qy = y + 15;                                                                // el pósit de 1998
    caja(g, qx, qy, 18, 13, '#ffe830', '#c8b020'); microC(g, '1998', qx + 9, qy + 4, kit.INK);
    rect(g, x + w - 8, y + h + 8, 2, 5, '#3a6ad0'); line(g, x + w - 4, y + h, x + w - 6, y + h + 8, C.metalSh);
  }
  function calendario(g) {
    const x = 596, y = 32, w = 34, h = 26;
    caja(g, x, y, w, h, C.papel, C.papelSh); rect(g, x + 1, y + 1, w - 2, 7, '#c83030');
    microC(g, 'TORNILLO', x + (w >> 1), y + 2, '#ffffff');
    rect(g, x + 3, y + 10, 6, 2, '#8a8c96'); rect(g, x + 5, y + 12, 2, 6, '#8c5631');                 // el martillo
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) px(g, x + 12 + c * 3, y + 11 + r * 3, c === 5 ? C.rojo : L.ink);
    ellipse(g, x + 6, y + 21, 2, 2, '#8a8c96');
  }
  function coro(g, view, t) {
    // DEV 1, 2 y 3: tres espaldas iguales a propósito (sudadera CARBÓN con la capucha caída y cascos: nadie más
    // del reparto viste así), con las manos enfadadas
    const gir = view.state === 'girados';
    [{ cx: 626, pelo: '#4a3020' }, { cx: 644, pelo: '#2a2228' }, { cx: 662, pelo: '#6a4026' }].forEach((s, i) => {
      sillaEspaldas(g, s.cx, 104, { c: '#3a3058', sh: '#2a2240', giro: gir ? -2 : i === 1 ? 1 : 0 });
      espalda(g, s.cx, 62, { pelo: s.pelo, ropa: '#34333e', cascos: true, capucha: true });
      const ph = (gir ? 0 : t / 160) + i * 1.7;
      for (const side of [-1, 1]) {
        const sw = Math.sin(ph + (side > 0 ? 1.4 : 0)), bx = s.cx + side * 8, by = 76;
        const hx = Math.round(bx + side * (2 + sw * 2)), hy = Math.round(by - 3 - Math.abs(Math.cos(ph + side)) * 3);
        line(g, bx, by + 2, hx, hy + 2, '#24232c', 2);
        ellipse(g, hx, hy, 3, 3, L.ink); ellipse(g, hx, hy, 2, 2, C.piel);
      }
    });
  }
  function semaforo(g, view) {
    const x = 632, y = 26, w = 12, h = 30, st = String(view.state || 'rojo');
    const lit = /^[aá]mb/.test(st) ? 1 : st.startsWith('ver') ? 2 : 0;
    rect(g, x + 5, y - 4, 2, 4, C.metalSh);
    caja(g, x, y, w, h, '#2a2a32', null);
    const cols = [['#ff3a30', '#4a1210'], ['#ffc83a', '#4a3a10'], ['#4ae86a', '#10401c']];
    for (let i = 0; i < 3; i++) { const ly = y + 5 + i * 9; ellipse(g, x + 6, ly, 3, 3, i === lit ? cols[i][0] : cols[i][1]); if (i === lit) px(g, x + 5, ly - 1, '#ffffff'); }
  }
  function tazaNo(g) {
    const x = 605, y = 69;
    caja(g, x, y, 10, 11, '#ffffff', '#cfc6ae'); rect(g, x + 10, y + 3, 2, 5, L.ink);
    microC(g, 'NO', x + 5, y + 4, C.rojo);
  }
  function pantallaAnselmo(g, view, t) {
    const x = 644, y = 27, w = 36, h = 25, inte = !!view.flag('infografia_integrada'), found = !!view.flag('posit_descopeado');   // [simplificación] REVOCADO, con la salida en valor (kanban)
    caja(g, x, y, w, h, '#4a4c56', null);
    const sx = x + 2, sy = y + 2, sw = w - 4, sh = h - 4;
    rect(g, sx, sy, sw, sh, inte ? '#0e3a1a' : found ? '#3a0c0c' : '#1a0a0a');
    const Lns = inte ? [['HERMINIA', '#c8ffd0'], ['ACCESO', C.verde], ['OK', '#c8ffd0']]
      : found ? [['ACCESO', '#ff5a48'], ['REVOCADO', '#ffb0a0'], ['T-3000', '#ff8a70']] : [['ACCESO', '#ff5a48'], ['DENEGADO', '#ffb0a0'], ['HERMINIA', '#ff8a70']];
    Lns.forEach(([s, c], i) => microC(g, s, sx + (sw >> 1), sy + 1 + i * 7, c));
    if ((Math.floor(t / 500) & 1) === 0) px(g, sx + sw - 2, sy + sh - 2, '#ffffff');
  }
  function bandeja(g, view) {
    const x = 684, y = 60, w = 34, abierta = !!view.flag('pecera_bandeja_abierta');
    sombra(g, x + w / 2, 99, w / 2 + 2, 2);
    caja(g, x, y + 18, w, 21, '#f4f4ee', '#d0d0c8'); rect(g, x + 1, y + 23, w - 2, 8, '#24222a');
    microC(g, 'ENTREGAS', x + (w >> 1), y + 24, '#ffffff');
    for (let i = 0; i < 3; i++) {
      const by = y + 14 - i * 6, dx = (i === 2 && abierta) ? 6 : 0;
      caja(g, x + 5 + dx, by, 24, 4, C.metal, null);
      for (let k = 0; k < 5; k++) rect(g, x + 6 + dx + k * 5, by - 2, 4, 2, k === 2 ? '#ffffff' : C.papel);
    }
    rect(g, x + 4, y + 2, 1, 16, C.metalSh); rect(g, x + 29, y + 2, 1, 16, C.metalSh);
    if (abierta) { caja(g, x + 14, y - 6, 16, 9, '#ffffff', null); hline(g, x + 16, y - 4, 11, L.ink); rect(g, x + 17, y - 1, 9, 3, C.rojo); }
  }
  function ventanal(g, t, amanecer) {
    const x = 762, y = 30, w = 34, h = 40;
    caja(g, x - 3, y - 3, w + 6, h + 6, '#c8cad2', '#8a8c96');
    if (amanecer) {
      rect(g, x, y, w, h, '#f0a878'); rect(g, x, y + h - 14, w, 14, '#ffd8a0'); ellipse(g, x + 22, y + h - 7, 4, 4, '#fff4c8');
      rect(g, x, y + 18, 10, h - 18, '#8a5a7a'); rect(g, x + 26, y + 12, 8, h - 12, '#8a5a7a');
      g.save(); g.globalAlpha = 0.16; poly(g, [[x, y + h + 3], [x + w, y + h + 3], [x + w - 10, 144], [x - 70, 144]], '#ffd8a0'); g.restore();
    } else {
      ventanaNoche(g, x, y, w, h, { parteluz: false, marco: '#c8cad2' });
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      for (let i = 0; i < 8; i++) { const yy = ((t || 0) / 1000 * (30 + i * 3) + i * 13) % (h + 6) - 3; g.fillStyle = '#9ac4ec'; g.fillRect(x + 2 + (i * 7) % (w - 4), Math.floor(y + yy), 1, 3); }
      g.restore();
    }
    vline(g, x + (w >> 1), y, h, '#c8cad2'); hline(g, x, y + 16, w, '#c8cad2');
    caja(g, x - 4, y + h + 3, w + 8, 3, '#f4f4ee', null);
    copo(g, x + 6, y + 6); copo(g, x + 24, y + 22);
  }
  function copo(g, x, y) { hline(g, x - 2, y, 5, '#ffffff'); vline(g, x, y - 2, 3, '#ffffff'); px(g, x - 1, y - 1, '#ffffff'); px(g, x + 1, y + 1, '#ffffff'); }
  function monitorValentin(g, view, t) {
    const mx = 724, my = 48, mw = 32, mh = 22, y = DT;
    rect(g, mx + 14, my + mh, 4, y - my - mh - 1, '#c8cad2'); rect(g, mx + 10, y - 1, 12, 1, '#c8cad2');
    caja(g, mx - 1, my - 1, mw + 2, mh + 2, '#24222a', null);
    const sx = mx + 1, sy = my + 1, sw = mw - 2, sh = mh - 2;
    // en su monitor, la Redacción en miniatura: las siete franjas de color y un Bruno verde de un píxel que se pasea
    rect(g, sx, sy, sw, 2, '#24222c');
    let fx = sx;
    for (const [c, fw] of [[C.pared.nucleo, 4], [C.pared.papel, 3], [C.pared.web, 5], [C.pared.economia, 3], [C.pared.infografia, 4], [C.pared.desarrollo, 7], [C.pared.diseno, 4]]) { rect(g, fx, sy + 2, fw, 10, c); fx += fw; }
    rect(g, sx, sy + 12, sw, sh - 12, '#3a3e4c');
    rect(g, sx + 9, sy + 4, 5, 3, view.flag('cms_vivo') ? '#14141c' : '#16306a');
    rect(g, sx + 20, sy + 5, 5, 4, '#f4f6f8');
    const bx = sx + 3 + Math.round(((view.t || t || 0) / 1200) % 22);
    rect(g, bx, sy + 11, 2, 1, '#7a4020'); rect(g, bx, sy + 12, 2, 3, '#2ec44a'); rect(g, bx, sy + 15, 2, 2, '#2a3458');
    rect(g, sx + 26, sy + 10, 1, 1, '#eac4a2'); rect(g, sx + 26, sy + 11, 1, 5, '#8c1c3c');
    caja(g, mx + 4, y - 3, 22, 3, '#f2f2ee', null); caja(g, mx + 31, y - 6, 5, 6, '#ffffff', null);
  }
  function directorio(g) {
    const { x, w } = PECERA_DIRECTORIO, y = 30, h = FL + 4 - y;
    sombra(g, x + w / 2, FL + 5, w / 2 + 2, 2);
    caja(g, x + 6, FL - 2, w - 12, 6, '#2a2c34', null);
    caja(g, x, y, w, h - 6, '#24262e', null);
    rect(g, x + 2, y + 2, w - 4, 11, kit.PLANTA['1'].c); label(g, 'PLANTA 1', x + w / 2, y + 2, kit.INK, { align: 'center' });
    [['DESPACHOS', kit.DEPTO.direccion.c], ['>REUNIONES', kit.DEPTO.direccion.c], ['VENDING', kit.DEPTO.office.c], ['SECRETARÍA', kit.DEPTO.papel.c], ['PAPEL', '#e2b444'], ['REDACCIÓN', kit.DEPTO.web.c]]
      .forEach(([t, c], i) => { const ly = y + 16 + i * 6; rect(g, x + 3, ly + 1, 3, 3, c); kit.micro(g, t, x + 7, ly, '#e8eaf2'); });
    ellipse(g, x + 6, y + h - 13, 2, 2, '#ff5a48'); kit.micro(g, 'AQUÍ', x + 11, y + h - 15, '#ffb0a0');
  }
  function termostato(g) {
    const { x, y } = G.TERMOSTATO;
    caja(g, x, y, 11, 10, '#e8e0c8', '#c8bea4'); rect(g, x + 2, y + 2, 7, 4, '#1e3a28'); kit.micro(g, '15', x + 3, y + 2, '#8af0a0');
    caja(g, x + 1, y + 11, 10, 5, C.amarillo, null); hline(g, x + 2, y + 13, 7, L.ink);
  }
  function custodia(g, view, t) {
    // la persiana a media altura, la llave con cinta roja, el libro negro y las dos manos con mitones morados (las únicas
    // de la casa: Custodia no tiene cuerpo) que tamborilean y, de vez en cuando, cuentan con los dedos; y el timbre «NO»
    const x = HATCH.x + SDX, y = HATCH.y, w = HATCH.w, T = t || 0;
    rect(g, x - 1, y - 1, w + 2, 9, '#a8aab4'); for (let ly = y + 1; ly < y + 7; ly += 2) hline(g, x - 1, ly, w + 2, '#7a7c86');
    rect(g, x - 1, y + 7, w + 2, 2, '#c8cad2'); hline(g, x - 1, y + 9, w + 2, L.ink);
    line(g, x + 31, y + 10, x + 31, y + 14, C.rojo, 2); rect(g, x + 30, y + 14, 3, 2, '#e2b444');
    poly(g, [[x + 1, y + 15], [x + 8, y + 15], [x + 8, y + 12], [x + 1, y + 11]], '#24222a');
    const cyc = T % 11000, counting = cyc > 8000 && cyc < 10200, nfing = counting ? 1 + Math.floor((cyc - 8000) / 700) : 0, tap = Math.floor(T / 140);
    const mano = (hx, hy, right, ph) => {
      rect(g, hx - 1, hy - 1, 11, 7, L.ink); rect(g, hx, hy, 9, 5, '#8a5ac8'); rect(g, hx + (right ? 8 : -1), hy + 1, 2, 4, '#6a42a0');
      for (let f = 0; f < 4; f++) { const up = counting && right ? (f < nfing ? 3 : 0) : ((tap + f * 2 + ph) % 6 === 0 ? 1 : 0); rect(g, hx + f * 2 + (right ? 1 : 0), hy - 3 - up, 2, 3 + up, '#e8b48c'); }
    };
    mano(x + 3, y + 10, false, 0); mano(x + 24, y + 10, true, 3);
    const bx = 108 + SDX, by = 53;                                                                 // el timbre con la pegatina «NO»
    caja(g, bx, by + 7, 12, 3, '#a8aab4', null); ellipse(g, bx + 6, by + 5, 6, 4, L.ink); ellipse(g, bx + 6, by + 5, 5, 3, '#e2b444');
    rect(g, bx + 3, by + 6, 6, 3, '#ffffff'); kit.micro(g, 'N', bx + 3, by + 4, C.rojo, { registrar: false });
  }

  // ---------------------------------------------------------------- layout: misma geometría, otro dibujo
  const Lo = art.layout;
  const dib = (id, fn, dx = 0) => ({ ...Lo[id], draw: dx ? corrido(fn, dx) : fn });
  const layout = {
    ...Lo,
    directorio_planta: dib('directorio_planta', directorio),
    custodia_precinto: dib('custodia_precinto', custodia),
    termostato: dib('termostato', termostato),
    pantalla_metricas: dib('pantalla_metricas', metricas, D),
    cuadrante_guardias: dib('cuadrante_guardias', cuadrante, D),
    arbol_navidad: dib('arbol_navidad', arbol, D),
    enchufe_pantalla: dib('enchufe_pantalla', enchufe, D),
    roscon_guardia: dib('roscon_guardia', rosconGuardia, D),
    figurantes_web: dib('figurantes_web', figurantes, D),
    monitor_yoli: dib('monitor_yoli', monitorYoli, D),
    ordenador_bruno: dib('ordenador_bruno', ordenadorBruno, D),
    silla_ramirez: dib('silla_ramirez', sillaRamirez, D),
    chaqueta_ramirez_hotspot: dib('chaqueta_ramirez_hotspot', chaqueta, D),
    taza_abandonada: dib('taza_abandonada', taza, D),
    mesa_dibujo: dib('mesa_dibujo', mesaDibujo, D),
    roscon_infografia: dib('roscon_infografia', rosconInfo, D),
    herminia_portatil: dib('herminia_portatil', herminia, D),
    cartel_frontera: dib('cartel_frontera', cartelFrontera, D),
    frontera_carrocero: dib('frontera_carrocero', frontera, D),
    kanban: dib('kanban', kanban, D),
    calendario_ferreteria: dib('calendario_ferreteria', calendario, D),
    semaforo_ruido: dib('semaforo_ruido', semaforo, D),
    pantalla_anselmo: dib('pantalla_anselmo', pantallaAnselmo, D),
    taza_no: dib('taza_no', tazaNo, D),
    coro_desarrollo: dib('coro_desarrollo', coro, D),
    mesa_guardia: dib('mesa_guardia', mesaGuardia, D),
    bandeja_diseno: dib('bandeja_diseno', bandeja, D2),
    ventana: { ...Lo.ventana, sprites: { default: corrido((g, v, t) => ventanal(g, t, false), D2), amanecer: corrido((g, v, t) => ventanal(g, t, true), D2) } },
  };
  const animaWeb = corrido((g, view, t) => {
    pantallita(g, 220, DT - 15, 15, 13, (Math.floor(t / 4000) & 1) ? 'salvapantallas' : 'texto', t, 3);
    pantallita(g, 237, DT - 15, 15, 13, 'grafica', t, 5);
    pantallita(g, 255, DT - 15, 14, 13, (Math.floor(t / 3000) & 1) ? 'grafica' : 'texto', t, 9);
    pantallita(g, 270, DT - 15, 13, 13, 'texto', t, 11);
  }, D);
  return {
    ...art,
    layout,
    draw: dibujarSala,
    foreground: frente,
    animate: (g, view, t) => { animaWeb(g, view, t); corrido(monitorValentin, D2)(g, view, t); },
  };
}
