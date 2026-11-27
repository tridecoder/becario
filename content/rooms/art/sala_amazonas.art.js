// SALA `sala_amazonas` — ARTE Y GEOMETRÍA (rediseño P4, docs/GUIA_REDISENO.md §5; portado de la prueba pintada
// docs/informes/propuesta/arte/sala_amazonas.propuesta.art.js con la ORDEN DE DIRECCIÓN (ii) aplicada).
// Biblia §3.6; adenda §3.9 y §11.3. Sala de reuniones «Amazonas» de la planta 1 (Dirección): papel pintado de selva,
// moqueta verde con ALFOMBRA DE REUNIÓN (canto dorado) y una mesa de nogal que cruza la sala.
//
//  · CABECERA a la DERECHA, contra el ventanal y bajo el downlight grande: el sillón burdeos ES DE GERVASIO. Preside
//    SENTADO en los Actos I-II; en el III está de pie junto a su sillón vacío. No hay ninguna placa «PRESIDENCIA».
//  · El LECTOR MEDIO (Acto III) es un expositor de Marketing aparcado a la IZQUIERDA de la pantalla de proyección,
//    delante del pie de la mesa, con su propio foco (penumbra + `luz: 1`). Nunca en la cabecera (≥ 186 px de ella).
//    Al empujarlo cae hacia la derecha, delante de la mesa, y los catorce botellines (que están justo ahí) vuelan.
//  · Estado «huida» (reunion_terminada, Actos I-II): sillas desordenadas, una volcada, papeles por el suelo; el
//    planillo queda en la mesa; el orden del día, tachado.
//  · Acto III: penumbra del motor (`penumbra`, nunca un overlay que oscurezca actores): quedan iluminados la pantalla
//    (diapositiva 247 → 248), el Lector Medio y, tenue, el sillón vacío. La tele, muerta; la caja de cables, quieta.
//  · [P4] Actos I-II: los tres de Mercados son ACTORES (`mercados_1..3`) sentados tras la mesa; Maripaz, en el
//    extremo izquierdo del lado del fondo (Acto II, hasta D1), con el borde del planillo asomando bajo ella
//    (`planillo_bajo_maripaz`). La tele gana el estado `entrada_1` (Celestino en directo, clímax).
//  · Señalética común: placa «1 DESPACHOS ◄» del kit sobre la puerta (nunca «Pajarera»), marco y umbral de Despachos.
// Mobiliario que tapa actores: la mesa y las sillas cercanas las pinta el objeto `botellines` (`layer: 'sorted'`,
// `prop: true`); el sillón presidencial y las sillas lejanas son fondo (detrás de todo el que está de pie).
import { PAL, rect, hline, vline, frameRect, px, line, poly, shade } from '../../../engine/draw.js';
import { drawText } from '../../../engine/font.js';
import * as kit from '../../lib/kit.js';
import { amazonasLimpia, detalleAtrezoLimpio } from './lib-amazonas-limpia.js';

const W = 320, FL = 96;
const PANT = { x: 122, y: 22, w: 120, h: 40 };          // pantalla del orden del día / proyección
const VENT = { x: 282, y: 18, w: 38, h: 50 };           // ventanal tras la cabecera
const TELE = { x: 248, y: 19, w: 28, h: 19 };           // tele de videollamadas en su brazo (credencia debajo)
const MESA = { fx0: 96, fx1: 272, fy: 82, nx0: 86, nx1: 282, ny: 96, panel: 7 };   // canto lejano, cercano, faldón
const CAB = 284;                                         // x de la cabecera (sillón de Gervasio)
const TAB = { x: 38, y: 57, w: 78, h: 35 };             // tablón de los carteles en guerra
// pies del Lector Medio (Acto III): EXPOSITOR DE MARKETING a la izquierda de la pantalla (x 118-246), delante del pie de
// la mesa, con su propio foco. NUNCA en la cabecera ni junto a una placa de presidencia (orden de dirección ii).
export const LECTOR_AT = [100, 120];
const BOT = { x: 116, y: 81 };                           // los catorce botellines (x 116-171), junto a la caída

// [P4] el borde del planillo asomando bajo Maripaz (8×3 px) sobre el canto del fondo de la mesa, junto a su cadera
export const MARIPAZ_AT = [120, 98];

// plano detalle del clímax (7.4): el reverso del cartón caído con la pegatina «Atrezo – Focus group 2014», a 3×
export function detalleAtrezo(g, r, t) {
  detalleAtrezoLimpio(g, r, t);
}

// ------------------------------------------------------------------ [P4] ENMIENDA E2 §4.2 · los anuncios de Maripaz
// Funciones de dibujo para api.detalle (coordenadas de PANTALLA dentro de r = { x, y, w, h }). La «×» de cerrar y la
// cuenta atrás las pinta el motor encima (`cerrarX`, `cuenta`).

/** §4.2.1 · el pop-up de la X menguante: «¿Le interesa anunciarse en esta conversación?», un «¡SÍ!» naranja enorme y,
 *  debajo, un «no, gracias» de 1 px de gris que casi no se ve. 150×60. */
export function popupComercial(g, r, t) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#fbfaf2');
  rect(g, x, y, w, 9, '#ececec'); hline(g, x, y + 9, w, '#c8c0b0');
  kit.micro(g, 'PUBLICIDAD', x + 4, y + 2, '#8a8a96', { registrar: false });
  drawText(g, '¿Le interesa anunciarse', x + (w >> 1), y + 9, '#2a2430', { align: 'center', outline: null });
  drawText(g, 'en esta conversación?', x + (w >> 1), y + 19, '#2a2430', { align: 'center', outline: null });
  // el botón: enorme, naranja, latiendo
  const late = Math.floor((t || 0) / 380) % 2;
  const bw = 64 + late * 2, bh = 15 + late, bx = x + ((w - bw) >> 1), by = y + 33 - (late >> 1);
  rect(g, bx + 2, by + 2, bw, bh, '#b8a890');
  rect(g, bx, by, bw, bh, '#ff7a20'); frameRect(g, bx, by, bw, bh, '#b04a10'); hline(g, bx + 1, by + 1, bw - 2, '#ffb070');
  drawText(g, '¡SÍ, QUIERO!', x + (w >> 1), by + 1 + (bh >> 1) - 7, '#ffffff', { align: 'center', outline: '#b04a10' });
  // el «no»: diminuto, gris sobre gris claro (solo se lee si se busca)
  kit.micro(g, 'NO, GRACIAS', x + (w >> 1), y + h - 6, '#dcd8cc', { align: 'center', registrar: false });
}

/** §4.2.2 + [P10] · la página 7 según Comercial, EN PAPEL: solo formatos de prensa. Un robapáginas de Cafés Madrugón a
 *  la derecha, cuatro módulos arriba a la izquierda, el faldón de Siestatón abajo y, entre los módulos y el faldón, UNA
 *  línea gris de 1 px con su rótulo diminuto («noticia»). Ni banners ni pop-ups de pantalla. 200×100. */
export const PAGINA_COMERCIAL = { lineaY: 46 };          // la y (relativa) de la línea gris: el pop-up se levanta ahí
export function paginaComercial(g, r, t) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#f4efe0');
  // cabecera de página
  rect(g, x, y, w, 9, '#2a2430');
  kit.micro(g, 'ECONOMÍA', x + 4, y + 2, '#f4efe0', { registrar: false });
  kit.micro(g, '7', x + w - 7, y + 2, '#ffd040', { registrar: false });
  // el robapáginas: Cafés Madrugón, a la derecha, de la cabecera al faldón
  const cx = x + w - 42, cw = 40, cy = y + 11, ch = 39;
  rect(g, cx, cy, cw, ch, '#5a2e14'); frameRect(g, cx, cy, cw, ch, '#3a1a08');
  kit.micro(g, 'CAFÉS', cx + (cw >> 1), cy + 4, '#ffd8a0', { align: 'center', registrar: false });
  kit.micro(g, 'MADRUGÓN', cx + (cw >> 1), cy + 11, '#ffd8a0', { align: 'center', registrar: false });
  const tz = cx + (cw >> 1) - 6;
  rect(g, tz, cy + 22, 11, 9, '#fbfaf2'); rect(g, tz + 11, cy + 24, 2, 4, '#fbfaf2'); hline(g, tz + 1, cy + 23, 9, '#7a4a24');
  for (let i = 0; i < 3; i++) px(g, tz + 3 + i * 2, cy + 19 - (i & 1), '#d8c8b0');                        // el humo
  // cuatro módulos (dos filas de dos), uno de tiritas
  const mods = [['ANUNCIO', '#3a7ac8'], ['TIRITAS', '#c83a8a'], ['ANUNCIO', '#2c9a4c'], ['ANUNCIO', '#d88a20']];
  const lx = x + 3, lw = cx - 3 - lx, mw = Math.floor((lw - 2) / 2), mh = 15;
  mods.forEach(([txt, c], i) => {
    const mx = lx + (i % 2) * (mw + 2), my = y + 11 + Math.floor(i / 2) * (mh + 2);
    rect(g, mx, my, mw, mh, c); frameRect(g, mx, my, mw, mh, shade(c, -0.3));
    kit.micro(g, txt, mx + (mw >> 1), my + 5, '#ffffff', { align: 'center', registrar: false });
  });
  // LA NOTICIA: una sola franja gris de 1 px, con su rótulo diminuto
  const ny = y + PAGINA_COMERCIAL.lineaY;
  hline(g, lx + 20, ny, lw - 52, '#9a968c');
  kit.micro(g, 'NOTICIA', lx + lw - 29, ny - 2, '#9a968c', { registrar: false });
  // el faldón de Siestatón: de lado a lado, abajo
  const fy = y + 52, fh = h - 52 - 2;
  rect(g, x + 2, fy, w - 4, fh, '#22336a');
  frameRect(g, x + 2, fy, w - 4, fh, '#0e1430');
  drawText(g, 'COLCHONES SIESTATÓN', x + 4 + ((w - 60) >> 1), fy + 4, '#ffffff', { align: 'center', outline: '#0e1430' });
  kit.micro(g, 'DUERMA COMO NUNCA', x + 4 + ((w - 60) >> 1), fy + 20, '#9fd0ff', { align: 'center', registrar: false });
  kit.micro(g, 'ANUNCIO: 40 LÍNEAS', x + 4 + ((w - 60) >> 1), fy + 30, '#ffcc33', { align: 'center', registrar: false });
  // el colchón (con su almohada) y las zetas
  const kx = x + w - 52, ky = fy + 20;
  rect(g, kx, ky, 42, 9, '#e8ecf8'); frameRect(g, kx, ky, 42, 9, '#9aa8c8'); hline(g, kx + 1, ky + 4, 40, '#c8d0e8');
  rect(g, kx + 3, ky - 4, 12, 5, '#ffffff'); frameRect(g, kx + 3, ky - 4, 12, 5, '#9aa8c8');
  const z = Math.floor((t || 0) / 500) % 3;
  for (let i = 0; i <= z; i++) kit.micro(g, 'Z', kx + 20 + i * 6, ky - 8 - i * 4, '#ffffff', { registrar: false });
}

/** [P10] El pop-up DE PAPEL: Maripaz abre el planillo por el pliegue y se levanta un colchón de cartulina troquelada,
 *  como en los libros desplegables, que tapa la línea gris. La misma página detrás (con el pliegue marcado), y el
 *  colchón que sube en ~0,7 s sobre dos pestañas de cartulina en V. 200×100. */
export const POPUP_MS = 700;
export function paginaPopup(g, r, t) {
  paginaComercial(g, r, t);
  const { x, y, w } = r;
  const k = Math.max(0, Math.min(1, (t || 0) / POPUP_MS));
  const e = 1 - Math.pow(1 - k, 3);
  // el pliegue del planillo, abierto: una arruga vertical en el centro de la página
  const fx = x + (w >> 1);
  vline(g, fx, y + 10, 88, '#c8bea4'); vline(g, fx + 1, y + 10, 88, '#fbf8ec');
  const cx = x + 23 + ((w - 100) >> 1);                          // centro de la línea gris (paginaComercial)
  const base = y + PAGINA_COMERCIAL.lineaY + 4;                    // sale del pliegue, justo bajo la línea
  const cw = 104, x0 = cx - (cw >> 1), x1 = x0 + cw;
  const fh = Math.max(1, Math.round(15 * e));                      // cara delantera del colchón (sube)
  const td = Math.round(11 * e);                                   // fondo de la cara de arriba (perspectiva)
  const ins = Math.round(9 * e);
  const top = base - fh;
  // sombra que proyecta en la página
  g.save(); g.globalAlpha = 0.4 * e; poly(g, [[x0 + 2, base], [x1 + 2, base], [x1 + 10, base + 6], [x0 + 10, base + 6]], '#3a3020'); g.restore();
  // las dos pestañas de cartulina en V que lo levantan (cartulina parda, por los lados)
  if (fh > 3) {
    for (const [sx, d] of [[x0 + 6, -1], [x1 - 7, 1]]) {
      poly(g, [[sx, base + 1], [sx + d * 7, top + 2], [sx + d * 2, top + 2]], '#b8a27a');
      line(g, sx, base + 1, sx + d * 7, top + 2, '#7a6440');
    }
  }
  // la cara de arriba (lo que se ve del colchón tumbado), con su almohada
  if (td > 1) {
    poly(g, [[x0, top], [x1, top], [x1 - ins, top - td], [x0 + ins, top - td]], '#f4f6fe');
    line(g, x0, top, x0 + ins, top - td, '#5a6890'); line(g, x1 - 1, top, x1 - ins - 1, top - td, '#5a6890');
    hline(g, x0 + ins, top - td, cw - ins * 2, '#5a6890');
    if (td >= 6) {
      const px0 = x0 + ins + 4, py0 = top - td + 2;
      rect(g, px0, py0, 22, Math.max(2, td - 4), '#ffffff'); frameRect(g, px0, py0, 22, Math.max(2, td - 4), '#9aa8c8');
    }
  }
  // la cara delantera: cartulina blanca acolchada, con el borde troquelado (dientes) y la marca
  rect(g, x0, top, cw, fh, '#dfe6f8');
  frameRect(g, x0, top, cw, fh, '#5a6890');
  for (let xx = x0 + 1; xx < x1 - 1; xx += 3) px(g, xx, top, '#ffffff');                   // los cortes del troquel
  if (fh >= 8) {
    for (let yy = top + 3; yy < base - 2; yy += 4) for (let xx = x0 + 4; xx < x1 - 3; xx += 6) px(g, xx, yy, '#a8b4d4');
    kit.micro(g, 'SIESTATÓN', cx, top + Math.max(2, (fh >> 1) - 2), '#1c2a58', { align: 'center', registrar: false });
  }
  hline(g, x0, base - 1, cw, '#3a4870');                                                  // el pliegue de la base
}

/** La tableta de Maripaz en alto (estampida, §4.3): un anuncio con su «5 s». Para api.sostener(MARIPAZ, { draw }). */
export const tabletaEnAlto = {
  draw(g, x, y, s, dir) {
    const tx = Math.round(x - 6), ty = Math.round(y - 30 * s);
    vline(g, Math.round(x), ty + 9, Math.round(26 * s), PAL.ink[1]);               // el brazo, estirado
    rect(g, tx - 1, ty - 1, 15, 11, PAL.ink[0]);
    rect(g, tx, ty, 13, 9, '#1c2a58');
    rect(g, tx + 1, ty + 1, 11, 3, '#ff7a20');
    kit.micro(g, '5', tx + 5, ty + 4, '#ffffff', { registrar: false });
    void dir;
  },
};
/** La tableta en alto DURANTE EL DUELO D1 (rediseño): a la altura de la cabeza pero del lado de Bruno, con el brazo
 *  estirado hacia él, para que se le vea la cara (la de la estampida, `tabletaEnAlto`, se la tapa). */
export const tabletaAlLado = {
  draw(g, x, y, s, dir) {
    const f = dir === 'right' ? 1 : -1;
    const tw = 13, th = 9;
    const tx = Math.round(f > 0 ? x + 4 : x - 4 - tw), ty = Math.round(y - 22 * s);
    const ax = f > 0 ? tx + 1 : tx + tw - 2, ay = ty + th;
    line(g, Math.round(x), Math.round(y), ax, ay, PAL.ink[1], 2);                       // el brazo, estirado
    line(g, Math.round(x), Math.round(y) - 1, ax, ay - 1, '#e8b48c');
    rect(g, tx - 1, ty - 1, tw + 2, th + 2, PAL.ink[0]);
    rect(g, tx, ty, tw, th, '#1c2a58');
    rect(g, tx + 1, ty + 1, tw - 2, 3, '#ff7a20');
    kit.micro(g, '5', tx + 5, ty + 4, '#ffffff', { registrar: false });
  },
};

// ------------------------------------------------------------------ geometría
const layout = {
  sala_a_pajarera: { rect: [4, 28, 36, 70], walkTo: [26, 112], face: 'left' },
  cartel_salida: { rect: [42, 28, 62, 29], walkTo: [70, 114], face: 'up' },
  carteles_amazonas: { rect: [TAB.x, TAB.y, TAB.w, TAB.h], walkTo: [70, 114], face: 'up' },
  orden_del_dia: { rect: [118, 18, 128, 46], walkTo: [182, 124], face: 'up' },
  proyector: { rect: [170, 0, 26, 14], walkTo: [182, 124], face: 'up', priority: 2, layer: 'front' },
  planillo_bajo_maripaz: { rect: [MARIPAZ_AT[0] + 2, 76, 14, 10], walkTo: [94, 124], face: 'right', priority: 3, layer: 'sorted', zy: 107 },
  botellines: { rect: [137, 80, 37, 13],   // [integrador] sin pisar el planillo (solape ≤ 30 %)
  walkTo: [144, 124], face: 'up', priority: 1, layer: 'sorted', zy: 106, prop: true },
  minicruasanes: { rect: [194, 83, 30, 10], walkTo: [210, 124], face: 'up', priority: 1, layer: 'sorted', zy: 108 },
  // ADENDA §3.9: la tele (muerta en el Acto III, cuando el objeto se oculta) y la caja de cables, sobre la credencia
  tele_amazonas: { rect: [244, 17, 36, 37], walkTo: [262, 124], face: 'up', prop: true },
  caja_cables: { rect: [246, 55, 32, 25], walkTo: [262, 124], face: 'up', prop: true },
  // PNJ (docs/GUIA_REDISENO.md §5). Gervasio PRESIDE SENTADO en la cabecera (derecha) en los Actos I-II; en el III,
  // de pie junto a su sillón vacío. Bruno le habla siempre desde la izquierda, a ≥ 24 px.
  gervasio_acta: {
    at: [286, 101, 'left'], pose: 'sentado', walkTo: [256, 124], face: 'right',
    positions: {
      preside: { at: [286, 101, 'left'], pose: 'sentado', walkTo: [256, 124], face: 'right' },
      rincon: { at: [304, 112, 'left'], walkTo: [278, 124], face: 'right' },
    },
  },
  // Lector Medio (Acto III): expositor de Marketing a la IZQUIERDA de la pantalla, delante del pie de la mesa, con su
  // foco (`luz: 1`). Bruno lo empuja desde su izquierda; cae hacia la derecha, delante de la mesa (climax.js).
  lector_medio: { at: [LECTOR_AT[0], LECTOR_AT[1], 'down'], walkTo: [LECTOR_AT[0] - 24, LECTOR_AT[1] + 4], face: 'right', luz: 1 },
  inigo_sinergia: { at: [222, 122, 'left'], walkTo: [198, 124], face: 'right' },
  // [P4] Actos I-II: los tres de Mercados, sentados tras la mesa (la mesa les tapa de cintura abajo); en la estampida
  // saltan la mesa hacia la franja delantera y huyen por la puerta (sala_amazonas.js). Maripaz, en el extremo del fondo.
  // [PA] E5 §2.1.6: con el atasco abierto (`sala_amazonas_atasco`) están encajados en la puerta; Bruno se les acerca
  // por la franja de la izquierda (la lógica elige la posición con `pos`)
  mercados_1: { at: [146, 98, 'down'], pose: 'tras_mesa', walkTo: [120, 122], face: 'right',
    positions: { mesa: { at: [146, 98, 'down'], pose: 'tras_mesa', walkTo: [120, 122], face: 'right' },
      atasco: { at: [20, 112, 'left'], walkTo: [58, 118], face: 'left' } } },
  mercados_2: { at: [172, 98, 'down'], pose: 'tras_mesa', walkTo: [146, 122], face: 'right',
    positions: { mesa: { at: [172, 98, 'down'], pose: 'tras_mesa', walkTo: [146, 122], face: 'right' },
      atasco: { at: [24, 113, 'left'], walkTo: [58, 118], face: 'left' } } },
  mercados_3: { at: [198, 98, 'down'], pose: 'tras_mesa', walkTo: [172, 122], face: 'right',
    positions: { mesa: { at: [198, 98, 'down'], pose: 'tras_mesa', walkTo: [172, 122], face: 'right' },
      atasco: { at: [28, 112, 'left'], walkTo: [58, 118], face: 'left' } } },
  maripaz_remitido: { at: [MARIPAZ_AT[0], MARIPAZ_AT[1], 'down'], pose: 'tras_mesa', walkTo: [94, 124], face: 'right' },
};

const ART = {
  room: 'sala_amazonas',
  width: W,
  rediseno: true,
  dynamic: true,
  scale: { yFar: 96, far: 0.92, yNear: 142, near: 1.04 },
  // walkbox en U: perímetro libre alrededor de la mesa (izquierda junto a la puerta, franja delantera y la cabecera)
  walkboxes: [{ id: 'suelo', poly: [[4, 102], [84, 102], [84, 118], [282, 118], [282, 100], [316, 100], [318, 142], [2, 142]] },
    // [P4] pasillo del lado del fondo (tras la mesa): solo se abre a mano en la estampida y en la salida de Maripaz
    { id: 'fondo', when: 'sala_amazonas_fondo_abierto', poly: [[78, 96], [214, 96], [214, 101], [88, 101], [86, 107], [78, 107]] }],
  entries: { pajarera: [28, 114, 'right'] },
  layout,
};
export { PANT, VENT, MESA, CAB };

export default amazonasLimpia(ART, { W, FL, PANT, VENT, TELE, MESA, CAB, TAB, LECTOR_AT, BOT, MARIPAZ_AT });
