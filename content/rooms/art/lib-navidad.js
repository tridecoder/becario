// NAVIDAD · tanda 3 ([N1] [N2] [N7]; docs/GUION_PROPUESTA_LIMPIO.md): atrezzo de temporada compartido por las salas.
// Decoración DECADENTE (espumillón pelado, una bola sola, cinta de embalar), roscones de Reyes sin abrir en las mesas y
// sus cajas. Nada religioso, nada de villancicos ni titulares: solo atrezzo. Todo en coordenadas de la sala, sin canto
// vivo (lo que es hotspot lo marca su sala). Paleta del motor (docs/ART_GUIDE.md).
import { PAL, rect, hline, vline, px, ellipse, ditherOverlay, shade } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';

const h2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Espumillón colgado entre (x0, y) y (x1, y) con comba `sag`; «pelado»: le faltan tramos (`gaps` de 0 a 1). */
export function espumillon(g, x0, x1, y, { sag = 4, col = PAL.gold, gaps = 0.18, seed = 1, cinta = true } = {}) {
  const n = x1 - x0;
  for (let i = 0; i <= n; i++) {
    const u = i / n, yy = Math.round(y + Math.sin(u * Math.PI) * sag);
    if (h2(Math.floor(i / 4) + seed, seed) < gaps) continue;          // un tramo sin pelo
    const r = h2(i, seed);
    px(g, x0 + i, yy, r < 0.33 ? col[5] : r < 0.66 ? col[4] : col[3]);
    if (r > 0.5) px(g, x0 + i, yy + 1, col[2]);
    if (r > 0.85) px(g, x0 + i, yy - 1, col[6] || col[5]);
  }
  if (cinta) {                                                         // sujeto con cinta de embalar en los extremos
    rect(g, x0 - 1, y - 1, 3, 2, PAL.paper[4]); rect(g, x1 - 1, y - 1, 3, 2, PAL.paper[4]);
  }
}

/** Una bola de Navidad (una sola, mate) colgando de un hilo de `hilo` px. */
export function bola(g, x, y, col = PAL.red, hilo = 3) {
  vline(g, x, y, hilo, PAL.metal[4]);
  ellipse(g, x, y + hilo + 2, 2, 2, col[3]); px(g, x - 1, y + hilo + 1, col[5]); px(g, x + 1, y + hilo + 3, col[1]);
  px(g, x, y + hilo, PAL.gold[4]);
}

/** Un roscón de Reyes visto de lado (w px de ancho): rosca dorada, azúcar y fruta escarchada roja y verde. */
export function roscon(g, x, y, w = 12, { mordido = false } = {}) {
  hline(g, x + 2, y, w - 4, PAL.wood[6]);
  hline(g, x + 1, y + 1, w - 2, PAL.wood[5]); hline(g, x + (w >> 1) - 1, y + 1, 2, PAL.wood[3]);   // el agujero, de canto
  hline(g, x, y + 2, w, PAL.wood[5]); px(g, x, y + 2, PAL.wood[4]); px(g, x + w - 1, y + 2, PAL.wood[4]);
  hline(g, x + 1, y + 3, w - 2, PAL.wood[3]);
  for (let i = 0; i < w - 4; i += 2) px(g, x + 2 + i, y, PAL.paper[7]);                       // azúcar
  px(g, x + 2, y + 1, PAL.red[4]); px(g, x + w - 3, y + 1, PAL.leaf[5]); px(g, x + (w >> 1) + 2, y + 2, PAL.red[5]);
  if (w > 10) px(g, x + (w >> 1) - 3, y + 2, PAL.gold[5]);
  if (mordido) rect(g, x + w - 3, y, 3, 2, PAL.ink[1]);
}

/** La caja de un roscón (sin abrir: tapa con ventanita y el lazo de rafia). `sellos`: los tres de Begoña encima;
 *  `logo`: pegatina de logo (Maripaz). Devuelve la caja que ocupa: [x, y, w, h]. */
export function rosconCaja(g, x, y, { w = 16, h = 6, col = PAL.paper, sellos = false, logo = null, abierta = false } = {}) {
  ditherOverlay(g, x + 1, y + h, w, 1, PAL.shadow, 0.5);
  rect(g, x, y, w, h, col[5]); hline(g, x, y, w, col[7]); hline(g, x, y + h - 1, w, col[2]);
  vline(g, x, y, h, col[6]); vline(g, x + w - 1, y, h, col[3]);
  if (abierta) {
    rect(g, x + 1, y + 1, w - 2, h - 2, col[3]);
    rect(g, x + 1, y - 3, w - 2, 3, col[4]); hline(g, x + 1, y - 3, w - 2, col[6]);     // la tapa, levantada y vacía
    return [x, y - 3, w, h + 3];
  }
  // la ventanita de celofán con el roscón dentro
  rect(g, x + 3, y + 1, w - 6, h - 3, PAL.wood[5]); hline(g, x + 3, y + 1, w - 6, PAL.wood[6]);
  px(g, x + 4, y + 2, PAL.red[4]); px(g, x + w - 5, y + 2, PAL.leaf[5]); px(g, x + (w >> 1), y + 1, PAL.paper[7]);
  ditherOverlay(g, x + 3, y + 1, w - 6, 1, '#ffffff', 0.35);
  // la rafia
  vline(g, x + (w >> 1) + 3, y, h, PAL.red[3]); px(g, x + (w >> 1) + 2, y - 1, PAL.red[4]); px(g, x + (w >> 1) + 4, y - 1, PAL.red[4]);
  if (sellos) { px(g, x + 1, y + 1, PAL.red[3]); px(g, x + 2, y + h - 2, PAL.blue[4]); px(g, x + w - 2, y + h - 2, PAL.crt[4]); }
  if (logo) { rect(g, x + w - 5, y + 1, 4, 3, logo); px(g, x + w - 4, y + 2, PAL.paper[7]); }
  return [x, y, w, h];
}

/** Una pila de cajas de roscón vacías, aplastadas (Sistemas: las de los proveedores). n cajas, de abajo arriba. */
export function cajasAplastadas(g, x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const yy = y - i, dx = Math.round((h2(i, 9) - 0.5) * 3);
    const c = i % 2 ? PAL.paper[4] : PAL.paper[5];
    hline(g, x + dx, yy, 16, c); px(g, x + dx, yy, PAL.paper[6]); px(g, x + dx + 15, yy, PAL.paper[2]);
    if (i % 3 === 0) px(g, x + dx + 9, yy, PAL.red[3]);                // restos de rafia
  }
}

/** Un copo de papel recortado pegado al cristal (decadente: le falta un brazo). */
export function copoPapel(g, x, y, col = PAL.paper[7]) {
  hline(g, x - 2, y, 5, col); vline(g, x, y - 2, 3, col);              // sin el brazo de abajo
  px(g, x - 1, y - 1, col); px(g, x + 1, y + 1, col); px(g, x + 1, y - 1, col);
}

/** Un cartelito de folio con `texto` en micro, pegado con cinta. */
export function folio(g, x, y, texto, col = PAL.ink[2]) {
  const w = kit.microW(texto) + 4;
  rect(g, x, y, w, 7, PAL.paper[7]); hline(g, x, y + 6, w, PAL.paper[3]);
  rect(g, x + 1, y - 1, 3, 2, PAL.paper[4]); rect(g, x + w - 4, y - 1, 3, 2, PAL.paper[4]);
  kit.micro(g, texto, x + 2, y + 1, col);
  return w;
}

void shade;

/** El decorado de temporada de cada sala (lo llama el `draw` de fondo de su arte; la Redacción y el Vestíbulo pintan el
 *  suyo con más detalle en su propio arte). Coordenadas de cada sala. Solo fondo: ningún hotspot nuevo. */
export const DECORADO = {
  office(g) {
    espumillon(g, 44, 84, 12, { sag: 4, seed: 4 });
    espumillon(g, 200, 252, 14, { sag: 5, seed: 8, gaps: 0.3, col: PAL.red });
    bola(g, 271, 8, PAL.gold, 3);
  },
  catacumba(g) {
    espumillon(g, 92, 166, 12, { sag: 6, seed: 6, gaps: 0.3 });
    bola(g, 197, 11, PAL.red, 5);
    rosconCaja(g, 256, 80, { w: 13, h: 5, col: PAL.paper });         // [N2] el roscón de la Redacción de papel, sin abrir
  },
  pajarera(g) {
    espumillon(g, 168, 214, 32, { sag: 3, seed: 2 });
    bola(g, 240, 42, PAL.blue, 3);
    rosconCaja(g, 218, 70, { w: 13, h: 5 });                        // [N2] el roscón de los Despachos, en el mostrador
  },
  sala_amazonas(g) {
    espumillon(g, 124, 242, 18, { sag: 3, seed: 9, gaps: 0.25 });
  },
  ecosistema(g) {
    espumillon(g, 102, 186, 22, { sag: 4, seed: 12, col: PAL.red, gaps: 0.25 });
    rosconCaja(g, 318, 71, { w: 13, h: 5, logo: '#ff7a52' });       // [N2] el de Maripaz, con la pegatina del logo
  },
  eventos(g) {
    espumillon(g, 386, 452, 47, { sag: 2, seed: 13, gaps: 0.35 });
  },
  administracion(g) {
    espumillon(g, 166, 222, 33, { sag: 2, seed: 14, gaps: 0.3 });
  },
  cpd(g) {
    espumillon(g, 240, 304, 27, { sag: 2, seed: 15, gaps: 0.4 });
  },
};
export function decorado(g, sala) { const f = DECORADO[sala]; if (f) f(g); }
