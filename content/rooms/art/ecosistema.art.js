// SALA `ecosistema` — Marketing y Comercial (planta 2, «el Ecosistema»). Arte y geometría. Rediseño P4 (docs/GUIA_REDISENO.md
// §3, §7; propuesta §4.7). Biblia §3.7 + adenda §3.7, §8bis y §13.4. 432 px con scroll, cinco zonas de izquierda a derecha
// (content/lib/edificio.js ECOSISTEMA_ZONAS), cada una con suelo, filete, pilastra y (los departamentos) rótulo colgado:
//   NÚCLEO 0-96 ........... el kit del edificio (kit.nucleo, FL = 94): escalera que BAJA «1 REDACCIÓN ▼» y ascensor «2».
//                           Marketing le ha puesto los PUFS delante al ascensor (gag A§14.2), sin tapar la botonera.
//   MARKETING 96-190 ...... moqueta lila gruesa, Memphis: el embudo «VEN · MIRA · COMPARTE · ?», la pizarra SINERGIA sobre
//                           la mesa vacía de Tadeo (con su portátil, que nunca se cierra) y el aro de luz de Borja (E2: Borja ya no está;
//                           su móvil, en el aro, publica solo).
//   puerta de EVENTOS 190-242 doble hoja ciruela con ojos de buey por los que se escapan los focos, piloto «5 MIN»,
//                           placa «2 EVENTOS» (en la fila de placas y rótulos, y 2) y umbral granate.
//   COMERCIAL 242-384 ..... roll-up «SU ANUNCIO AQUÍ» (desplegado / enrollado), termómetro de ventas al 97 %, el lema
//                           ENTERO en 4 líneas, la mesa de Maripaz con el monitor de Comercial (E2 §4.4).
//   PASILLO 384-432 ....... boca de 46 px (dibujada en coordenadas de 400 px, `corrido` +32) en perspectiva hacia Administración (ventanilla al fondo, placa
//                           «2 ADMINISTRACIÓN ►»), con la impresora de la tercera ENTERA dentro y, en el suelo delante
//                           de su bandeja, la piel de plátano de la plaza 7.
// Paleta: lila y fucsia (Marketing), ciruela y granate (Eventos), naranja melocotón (Comercial), verde oliva (pasillo).
import { PAL, px, rect, hline, vline, frameRect, poly, ellipse, hash2 } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { drawText } from '../../../engine/font.js';
import { nucleoGeom } from '../../lib/edificio.js';
import { ecosistemaLimpia } from './lib-ecosistema-limpia.js';

const W = 432, FL = 94;
const PX = 32;                       // el pasillo (y la impresora) se corren 32 px: Comercial ganó pared para que las placas respiren
const N = nucleoGeom('ecosistema', FL);
const LEMA = 'TODO ES UNA OPORTUNIDAD SI TIENE UN MÓDULO AL LADO';
const PUERTA_EV = { x: 199, y: 38, w: 34, h: FL - 38 };       // hueco de la doble hoja de Eventos

const layout = {
  // núcleo (geometría común del edificio)
  ecosistema_a_pecera: { rect: N.escaleras.baja.rect, walkTo: N.escaleras.baja.walkTo, face: N.escaleras.baja.face },
  ascensor_ecosistema: { rect: N.ascensor.rect, walkTo: N.ascensor.walkTo, face: 'up' },
  pufs: { rect: [52, 91, 38, 14], walkTo: [72, 116], face: 'up' },
  // Marketing
  embudo_marketing: { rect: [100, 32, 36, 42], walkTo: [130, 116], face: 'up' },
  pizarra_sinergia: { rect: [140, 30, 46, 30], walkTo: [162, 112], face: 'up' },
  portatil_tadeo: { rect: [148, 60, 28, 18], walkTo: [162, 112], face: 'up', priority: 1 },
  // la puerta de Eventos
  ecosistema_a_eventos: { rect: [194, 24, 44, 74], walkTo: [216, 108], face: 'up' },
  // Comercial
  rollup_comercial: { rect: [244, 32, 20, 64], walkTo: [254, 112], face: 'up', cache: true,
    },
  termometro_ventas: { rect: [267, 30, 22, 34], walkTo: [270, 112], face: 'up' },   // [P14] desde el Acto II, el cordel vacío
  // E6 §2.9.1: el rotulador colgado del cordel (I2: 3×9 px en x 283-285, y 70-78, a la derecha del tubo; Bruno, parado a su izquierda (walkTo 270), no lo tapa), pinchado en la parte baja del papelógrafo; rect = dibujo
  // crecido para el mínimo de la auditoría (12×10) y pegado bajo el rect del termómetro (que se acorta) para no solaparse
  rotulador_cordel: { rect: [277, 64, 12, 16], walkTo: [270, 112], face: 'up', priority: 1 },
  lema_enmarcado: { rect: [290, 18, 62, 33], walkTo: [318, 114], face: 'up' },
  // la piel de plátano, en el suelo JUSTO delante de la bandeja de la impresora (donde se para quien recoge un folio);
  // Bruno la mira desde su izquierda, sin tapar a Maripaz ni la impresora
  piel_platano: { rect: [377, 100, 19, 10], walkTo: [366, 112], face: 'right', priority: 2 },
  // el pasillo a Administración, con la impresora dentro (la impresora, a la izquierda de la boca; la salida, el resto)
  impresora_tercera: { rect: [354 + PX, 56, 20, 40], walkTo: [366 + PX, 108], face: 'up', priority: 1 },
  ecosistema_a_administracion: { rect: [370 + PX, 20, 28, 80], walkTo: [384 + PX, 108], face: 'right' },
  // [P4] E2 §3.2: el aro de luz de Borja (Borja ya no está): trípode con ruedas delante del embudo, móvil en el centro
  aro_borja: { rect: [107, 62, 24, 48], walkTo: [94, 124], face: 'right', priority: 2, layer: 'sorted', zy: 109 },
  // [P4] E2 §4.4: el monitor de Comercial, sobre la mesa de Maripaz (la portada de la web como la ve Comercial)
  pantalla_comercial: { rect: [291, 56, 28, 23], walkTo: [302, 114], face: 'up', priority: 1 },
  // PNJ (guía §10): Maripaz de pie junto a su mesa, con el lema detrás
  maripaz_remitido: { at: [328, 104, 'left'], walkTo: [302, 124], face: 'right' },
};

/** [P4] E2 §4.2.4 · el anuncio antes de entrar (interstitial): un cartel de Colchones Siestatón a toda la caja, con
 *  colchón, luna y zetas. La cuenta atrás («Podrá continuar en 5… 1», «Saltar anuncio ›») la pinta el motor. */
export function interstitialComercial(g, r, t) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#1c2a58');   // plano liso
  // estrellas y luna
  for (let i = 0; i < 28; i++) px(g, x + Math.floor(hash2(i, 3, 7) * w), y + Math.floor(hash2(i, 5, 7) * (h * 0.55)), i % 3 ? '#8aa0d8' : '#ffffff');
  ellipse(g, x + w - 30, y + 20, 10, 10, '#fff4c0'); ellipse(g, x + w - 26, y + 17, 9, 9, '#1c2a58');
  // la marca, grande
  drawText(g, 'COLCHONES SIESTATÓN', x + (w >> 1), y + 8, '#ffffff', { align: 'center', outline: '#0e1430', scale: 1 });
  drawText(g, 'DUERMA YA', x + (w >> 1), y + 24, '#ffcc33', { align: 'center', outline: '#0e1430', scale: 2 });
  // el colchón con su almohada, y las zetas que suben
  const kx = x + (w >> 1) - 50, ky = y + h - 36;
  rect(g, kx + 2, ky + 14, 100, 4, '#0a0f24');
  rect(g, kx, ky, 100, 14, '#e8ecf8'); frameRect(g, kx, ky, 100, 14, '#9aa8c8');
  for (let i = 1; i < 10; i++) vline(g, kx + i * 10, ky + 2, 10, '#d0d8ee');
  rect(g, kx + 6, ky - 7, 26, 8, '#ffffff'); frameRect(g, kx + 6, ky - 7, 26, 8, '#9aa8c8');
  const z = Math.floor((t || 0) / 450) % 4;
  for (let i = 0; i < z; i++) drawText(g, 'z', kx + 40 + i * 9, ky - 12 - i * 6, '#ffffff', { outline: '#0e1430' });
  // letra pequeña de verdad (la del anuncio, no la de Maripaz)
  kit.micro(g, 'SIESTATÓN: DORMIR TAMBIÉN ES TRABAJAR', x + 4, y + h - 7, '#6a7ab0', { registrar: false });
}

/** [P4] E2 §4.4 · plano detalle de la portada de la web en el monitor de Maripaz (Mirar, 1.ª vez): anuncio, anuncio,
 *  vídeo, UNA línea de noticia, anuncio. 180×90. */
export function portadaComercial(g, r, t) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#f4efe0');
  rect(g, x, y, w, 9, '#2a2430');
  kit.micro(g, 'PORTADA', x + 4, y + 2, '#f4efe0', { registrar: false });
  rect(g, x + w - 26, y + 2, 22, 5, '#ff7a20'); kit.micro(g, 'OFERTA', x + w - 15, y + 2, '#ffffff', { align: 'center', registrar: false });
  // anuncio, anuncio
  rect(g, x + 3, y + 11, (w >> 1) - 5, 16, '#3a7ac8'); kit.micro(g, 'ANUNCIO', x + 3 + ((w >> 1) - 5) / 2, y + 17, '#ffffff', { align: 'center', registrar: false });
  rect(g, x + (w >> 1) + 2, y + 11, (w >> 1) - 5, 16, '#2c9a4c'); kit.micro(g, 'ANUNCIO', x + (w >> 1) + 2 + ((w >> 1) - 5) / 2, y + 17, '#ffffff', { align: 'center', registrar: false });
  // el vídeo que se pone solo, con su ▶ y el altavoz a tope
  const vx = x + 3, vy = y + 30, vw = w - 6, vh = 30;
  rect(g, vx, vy, vw, vh, '#22336a');
  poly(g, [[vx + (vw >> 1) - 5, vy + 8], [vx + (vw >> 1) + 7, vy + 15], [vx + (vw >> 1) - 5, vy + 22]], '#ffffff');
  kit.micro(g, 'SIESTATÓN', vx + 4, vy + 3, '#ffcc33', { registrar: false });
  rect(g, vx + vw - 14, vy + vh - 8, 4, 4, '#ffffff'); poly(g, [[vx + vw - 10, vy + vh - 9], [vx + vw - 7, vy + vh - 11], [vx + vw - 7, vy + vh - 1], [vx + vw - 10, vy + vh - 3]], '#ffffff');
  const k = Math.floor((t || 0) / 300) % 3;
  for (let i = 0; i <= k; i++) vline(g, vx + vw - 5 + i * 2, vy + vh - 9 - i, 5 + i * 2, '#ffffff');
  // UNA línea de noticia (gris, 1 px) con su pósit
  const ny = y + 64;
  hline(g, x + 30, ny, w - 70, '#9a968c');
  kit.micro(g, 'NOTICIA', x + 4, ny - 2, '#9a968c', { registrar: false });
  rect(g, x + w - 38, ny - 4, 34, 9, '#ffe14a'); kit.micro(g, 'SE VE', x + w - 21, ny - 2, PAL.ink[2], { align: 'center', registrar: false });
  // otro anuncio
  rect(g, x + 3, y + 70, w - 6, h - 72, '#c83a8a'); kit.micro(g, 'TILAS CALMÍN', x + (w >> 1), y + 74, '#ffffff', { align: 'center', registrar: false });
}

const ART = {
  room: 'ecosistema',
  width: W,
  rediseno: true,
  scale: { yFar: 98, far: 0.88, yNear: 142, near: 1.04 },
  walkboxes: [{ id: 'suelo', poly: [[4, 100], [356 + PX, 100], [360 + PX, 98], [396 + PX, 98], [398 + PX, 142], [2, 142]] }],
  entries: { pecera: N.escaleras.baja.entrada, ascensor: N.ascensor.entrada, eventos: [216, 114, 'down'], administracion: [372 + PX, 116, 'left'] },
  layout,
};

export default ecosistemaLimpia(ART, { W, FL, PX, PUERTA_EV, LEMA });
