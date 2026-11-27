// Procedural pixel-art drawing helpers: palette, dithering, gradients, primitives and props.
// All helpers draw with integer fillRect calls (no anti-aliasing). Coordinates are in room pixels.
import { drawText, measure } from './font.js';

// ---------------------------------------------------------------- palette
// Ramps go dark -> light. Use ramp[i] indices; keep a room to 3-5 ramps for coherence.
export const PAL = {
  ink: ['#08060e', '#120e1c', '#1c1729', '#272036'],
  night: ['#121630', '#1b2244', '#26305c', '#344478', '#4a5e98', '#6a82b8', '#96acd6', '#c4d2ec'],
  dusk: ['#24152f', '#3e1f48', '#5e2a5a', '#873a64', '#b25060', '#d87462', '#eea46c', '#f8d290'],
  wood: ['#1e100b', '#331c12', '#4e2c1a', '#6c3e22', '#8c552c', '#ad713c', '#cc9354', '#e6b878'],
  green: ['#141f1a', '#1f3127', '#2c4535', '#3b5a45', '#4f7358', '#6a8f6e', '#8eaf8c', '#b7cfae'],
  teal: ['#0e2024', '#163236', '#20474a', '#2d5f60', '#3f7b78', '#5a9a92', '#80bab0', '#b0dad0'],
  paper: ['#4e463c', '#6e6454', '#92856e', '#b4a68a', '#d2c6a8', '#e8dfc6', '#f6f1e2', '#fffcf4'],
  metal: ['#1a1b22', '#2a2c36', '#3e414c', '#565a66', '#727682', '#9296a0', '#b6b9c0', '#dcdee2'],
  red: ['#260a10', '#441216', '#6a1c1c', '#952a24', '#bd4230', '#dc6a46', '#f09a6a'],
  leaf: ['#0b1c10', '#123018', '#1a4520', '#265e2a', '#367a32', '#4e963c', '#74b44e', '#a2d06c'],
  skin: ['#3e2318', '#653a26', '#8c5436', '#b5734c', '#d69468', '#ecb88c', '#f8d8b4'],
  gold: ['#3a2408', '#664414', '#94681c', '#c09028', '#e0b844', '#f6dc7a', '#fff4b8'],
  crt: ['#06140a', '#0e3018', '#185626', '#268a3a', '#4cc060', '#9cf0a4', '#e0ffe4'],
  blue: ['#0c1430', '#14224e', '#1e3672', '#2c5098', '#406ebc', '#6292d4', '#90b8e8', '#c8def6'],
  purple: ['#160e22', '#251838', '#382450', '#4e346a', '#684a88', '#8868a8', '#ae90c8'],
  black: '#08060e',
  white: '#fffcf4',
  light: '#fff4c8',
  shadow: '#08060e',
};

// ---------------------------------------------------------------- colour utils
function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
/** Mix two hex colours (t=0 -> a, t=1 -> b). */
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
/** Darken (amt<0) toward cool purple or lighten (amt>0) toward warm light. amt in -1..1 */
export function shade(hex, amt) {
  if (amt < 0) return mix(hex, '#100a1c', Math.min(1, -amt));
  return mix(hex, '#fff6dc', Math.min(1, amt));
}

// ---------------------------------------------------------------- random
/** Deterministic PRNG. rng(seed)() -> [0,1) */
export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function hash2(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---------------------------------------------------------------- dithering
const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
/** Threshold in [0,1) for absolute pixel position (patterns align across shapes). */
function bayer(x, y) { return (BAYER4[y & 3][x & 3] + 0.5) / 16; }
/** Pick colour from a ramp at position t (0..1) with ordered dithering between steps. */
export function ditherPick(x, y, ramp, t) {
  const n = ramp.length - 1;
  const p = Math.max(0, Math.min(1, t)) * n;
  const i = Math.floor(p);
  if (i >= n) return ramp[n];
  return bayer(x, y) < p - i ? ramp[i + 1] : ramp[i];
}

// ---------------------------------------------------------------- primitives
export function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); }
export function rect(ctx, x, y, w, h, c) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function hline(ctx, x, y, w, c) { rect(ctx, x, y, w, 1, c); }
export function vline(ctx, x, y, h, c) { rect(ctx, x, y, 1, h, c); }
/** Outline rectangle (1px). */
export function frameRect(ctx, x, y, w, h, c) { hline(ctx, x, y, w, c); hline(ctx, x, y + h - 1, w, c); vline(ctx, x, y, h, c); vline(ctx, x + w - 1, y, h, c); }
/** Bresenham line. */
export function line(ctx, x0, y0, x1, y1, c, thick = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  ctx.fillStyle = c;
  for (let guard = 0; guard < 4000; guard++) {
    ctx.fillRect(x0, y0, thick, thick);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** Paint pixels of a region using fn(x,y) -> colour|null, batching horizontal runs. */
function paint(ctx, x, y, w, h, fn) {
  x = Math.round(x); y = Math.round(y);
  for (let yy = y; yy < y + h; yy++) {
    let run = 0, runC = null, runX = x;
    for (let xx = x; xx <= x + w; xx++) {
      const c = xx < x + w ? fn(xx, yy) : undefined;
      if (c !== runC) {
        if (runC) { ctx.fillStyle = runC; ctx.fillRect(runX, yy, run, 1); }
        runC = c; run = 1; runX = xx;
      } else run++;
    }
  }
}

/** Overlay colour c on existing pixels at density t (0..1) — dithered shadow / light. */
export function ditherOverlay(ctx, x, y, w, h, c, t = 0.5) {
  if (t <= 0) return;
  paint(ctx, x, y, w, h, (xx, yy) => (bayer(xx, yy) < t ? c : null));
}
/** Vertical dithered gradient across a ramp (top = ramp[0] unless reverse). */
export function gradV(ctx, x, y, w, h, colors, reverse = false) {
  const cs = reverse ? [...colors].reverse() : colors;
  paint(ctx, x, y, w, h, (xx, yy) => ditherPick(xx, yy, cs, h <= 1 ? 0 : (yy - y) / (h - 1)));
}

/** Scanline polygon fill. fill = colour string or fn(x,y)->colour|null. pts = [[x,y],...] */
export function poly(ctx, pts, fill) {
  if (!pts || pts.length < 3) return;
  const ys = pts.map(p => p[1]);
  const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  const fn = typeof fill === 'function' ? fill : null;
  for (let y = y0; y < y1; y++) {
    const sy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + (sy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
      if (xb <= xa) continue;
      if (fn) paint(ctx, xa, y, xb - xa, 1, fn);
      else { ctx.fillStyle = fill; ctx.fillRect(xa, y, xb - xa, 1); }
    }
  }
}
/** Filled ellipse. fill = colour or fn(x,y,d) with d = normalized distance 0..1 from centre. */
export function ellipse(ctx, cx, cy, rx, ry, fill) {
  const fn = typeof fill === 'function' ? fill : null;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (Math.abs(dy) > 1) continue;
    const hw = rx * Math.sqrt(1 - dy * dy);
    const xa = Math.round(cx - hw), xb = Math.round(cx + hw);
    if (xb <= xa) continue;
    if (fn) paint(ctx, xa, y, xb - xa, 1, (xx, yy) => fn(xx, yy, Math.hypot((xx + 0.5 - cx) / rx, (yy + 0.5 - cy) / ry)));
    else { ctx.fillStyle = fill; ctx.fillRect(xa, y, xb - xa, 1); }
  }
}
/** Banded translucent glow (VGA-style smooth light): nested ellipses, centre alpha = alpha. */
export function glow(ctx, cx, cy, rx, ry, c = PAL.light, alpha = 0.3, bands = 5) {
  ctx.save();
  ctx.globalAlpha = alpha / bands;
  for (let i = bands; i >= 1; i--) ellipse(ctx, cx, cy, rx * i / bands, ry * i / bands, c);
  ctx.restore();
}
/** Small pixel text helper (uses engine font). */
export function label(ctx, text, x, y, color = PAL.ink[0], opts = {}) {
  return drawText(ctx, text, x, y, color, { outline: null, ...opts });
}
export { measure as measureText };

