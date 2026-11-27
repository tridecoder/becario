// KIT DEL SISTEMA DE DISEÑO (rediseño visual, docs/GUIA_REDISENO.md §3; portado de docs/informes/propuesta/lib/kit.js).
// ARCHIVO COMPARTIDO: los artistas lo IMPORTAN, no lo editan. Desde content/rooms/art/<sala>.art.js:
//   import * as kit from '../../lib/kit.js';
//   import { placa, rotuloZona, umbral, marcoPuerta, nucleo, zonaSuelo, filete, pilastra, cantoVivo, micro } from '../../lib/kit.js';
//
// Contenido
//   código de color ........ PLANTA (banda de la placa por planta), DEPTO (filete, suelo y rótulo por departamento)
//   texto ................... micro / microW / microLineas (microfuente 3×5 canónica), texto (fuente del juego o 3×5,
//                             partido en líneas y SIEMPRE entero sobre su soporte), cabe
//   señalética ............. placa (placa de destino), placaSala (la de una sala, con su nombre llano), rotuloDepto /
//                             rotuloZona (rótulo de departamento colgado del techo), flechaPx
//   umbrales y puertas ..... umbral, marcoPuerta, huecoAbierto, peldanos (medio nivel: Catacumba ↔ Office)
//   núcleo ................. ascensor, escalera, nucleo (ascensor + escalera idénticos en las 4 plantas; geometría en
//                             content/lib/edificio.js nucleoGeom)
//   zonas .................. zonaSuelo / sueloZona, filete, pilastra, mampara
//   interactivo ............ cantoVivo (1 px de luz cálida arriba-izquierda + 2 px de sombra de contacto)
//   registro ............... `registro`: cada placa / rótulo / texto deja su caja; la auditoría (tools/sala.mjs,
//                             tools/play-mouse.mjs --solo=geometria) comprueba que estén enteros y dentro de la sala.
import { px, label, measureText } from '../../engine/draw.js';
import { SALA } from './edificio.js';

// ================================================================== registro (para la auditoría)
export const registro = {
  items: [], problemas: [],
  reset() { this.items.length = 0; this.problemas.length = 0; },
  add(tipo, x, y, w, h, texto) { this.items.push({ tipo, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), texto: texto || '' }); },
  mal(msg) { if (!this.problemas.includes(msg)) this.problemas.push(msg); },
};

// ================================================================== código de color
/** Planta → banda de la placa (número de planta). */
export const PLANTA = {
  '-1': { nombre: 'P-1', c: '#3c8ad8', l: '#8cc4ff', d: '#1c3c6c' },   // azul técnico
  '0': { nombre: 'P0', c: '#3f9a5a', l: '#8ad69a', d: '#1c4a2a' },     // verde vestíbulo
  '1': { nombre: 'P1', c: '#2fa6a0', l: '#86e2d8', d: '#145450' },     // verde agua Redacción
  '2': { nombre: 'P2', c: '#9a5ad0', l: '#d0a4f4', d: '#4a2470' },     // lila planta 2
};
/** Departamento → acento (filete de pared, suelo de zona, luz y rótulo). `suelo` = rampa oscuro → claro. */
export const DEPTO = {
  web: { nombre: 'WEB', c: '#2fa6a0', suelo: ['#2a3a4c', '#33465a', '#3c5268'] },
  economia: { nombre: 'ECONOMÍA', c: '#5ab0e8', suelo: ['#2c3448', '#353e54', '#3e4862'] },
  redaccion: { nombre: 'REDACCIÓN', c: '#5ab0e8', suelo: ['#2c3448', '#353e54', '#3e4862'] },
  infografia: { nombre: 'INFOGRAFÍA', c: '#e8a030', suelo: ['#3c3428', '#4a4030', '#584c38'] },
  desarrollo: { nombre: 'DESARROLLO', c: '#9a6ae0', suelo: ['#2e2a44', '#38324f', '#423b5c'] },
  diseno: { nombre: 'DISEÑO Y PRODUCTO', c: '#f0f0e8', suelo: ['#6a6a70', '#7c7c84', '#8e8e96'] },
  direccion: { nombre: 'DESPACHOS', c: '#d8a040', suelo: ['#4a2e1c', '#5a3a24', '#6a462c'] },
  office: { nombre: 'VENDING', c: '#f0d060', suelo: ['#6a5a3a', '#7a6a44', '#8a7a50'] },
  papel: { nombre: 'CIERRE', c: '#c89050', suelo: ['#3a2618', '#4a3220', '#5a3e28'] },
  marketing: { nombre: 'MARKETING', c: '#ff5aa8', suelo: ['#3e2a4a', '#4a3258', '#563a66'] },
  eventos: { nombre: 'EVENTOS', c: '#e04050', suelo: ['#3a1420', '#4a1a28', '#5a2030'] },
  comercial: { nombre: 'COMERCIAL', c: '#f08a30', suelo: ['#3e2e3a', '#4a3646', '#563e52'] },
  administracion: { nombre: 'ADMINISTRACIÓN', c: '#8ac060', suelo: ['#2e3a2c', '#384634', '#42523c'] },
  sistemas: { nombre: 'SISTEMAS', c: '#3c8ad8', suelo: ['#1e2a3c', '#263448', '#2e3e54'] },
};
export const INK = '#141220', PAPEL = '#f2ecd8';

// ================================================================== MICROFUENTE 3×5 (canónica)
// Monoespaciada: 4 px por carácter (también el espacio), 5 px de alto (+1 encima para tildes). Mayúsculas, cifras,
// Á É Í Ó Ú Ü Ñ y signos . , : ; - _ ! ? / ' " ( ) % + = * < > ^ € · # & @. Sin «¿» ni «¡» (no caben: usa la fuente
// del juego). Sustituye a las microfuentes viejas de cada sala (solo queda tiny() de lib-oficina.js, que usa
// la pegatina del Lector Medio caído en content/actors.js).
const ROWS = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '##.', '#..', '##.', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'], N: ['###', '#.#', '#.#', '#.#', '#.#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
  '.': ['...', '...', '...', '...', '.#.'], ',': ['...', '...', '...', '.#.', '#..'], ':': ['...', '.#.', '...', '.#.', '...'],
  ';': ['...', '.#.', '...', '.#.', '#..'], '-': ['...', '...', '###', '...', '...'], _: ['...', '...', '...', '...', '###'],
  '(': ['.#.', '#..', '#..', '#..', '.#.'], ')': ['.#.', '..#', '..#', '..#', '.#.'], '?': ['##.', '..#', '.#.', '...', '.#.'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'], '/': ['..#', '..#', '.#.', '#..', '#..'], '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  '+': ['...', '.#.', '###', '.#.', '...'], '·': ['...', '...', '.#.', '...', '...'], '*': ['#.#', '.#.', '###', '.#.', '#.#'],
  '=': ['...', '###', '...', '###', '...'], '"': ['#.#', '#.#', '...', '...', '...'], "'": ['.#.', '.#.', '...', '...', '...'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'], '<': ['..#', '.#.', '#..', '.#.', '..#'], '^': ['.#.', '###', '...', '...', '...'],
  '€': ['.##', '###', '#..', '###', '.##'], '#': ['#.#', '###', '#.#', '###', '#.#'], '&': ['.#.', '#.#', '.#.', '#.#', '.##'],
  '@': ['###', '#.#', '###', '#..', '###'], ' ': ['...', '...', '...', '...', '...'],
};
const GLY = Object.fromEntries(Object.entries(ROWS).map(([k, r]) => [k, r.join('')]));
const ACENTO = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U', 'Ñ': 'N' };
export const MICRO_PASO = 4;

/** Ancho en px de un texto en microfuente (n caracteres → 4n − 1). */
export function microW(text) { return Math.max(0, [...String(text)].length * MICRO_PASO - 1); }
/** Texto 3×5. (x, y) = esquina superior izquierda (o el centro / el borde derecho con `align`). Devuelve el ancho.
 *  o: { align: 'center' | 'right', sombra: color (1 px abajo-derecha), registrar: true } */
export function micro(g, text, x, y, c = INK, o = {}) {
  const s = String(text).toUpperCase();
  const w = microW(s);
  let cx = o.align === 'center' ? Math.round(x - w / 2) : o.align === 'right' ? x - w : x;
  const x0 = cx;
  for (const ch of s) {
    const base = ACENTO[ch] || ch;
    const gl = GLY[base];
    if (!gl) { if (o.registrar !== false) registro.mal(`microfuente: sin glifo para «${ch}» en «${text}»`); cx += MICRO_PASO; continue; }
    for (let i = 0; i < 15; i++) if (gl[i] === '#') {
      if (o.sombra) px(g, cx + (i % 3) + 1, y + ((i / 3) | 0) + 1, o.sombra);
      px(g, cx + (i % 3), y + ((i / 3) | 0), c);
    }
    if (ch === 'Ñ') { px(g, cx, y - 1, c); px(g, cx + 2, y - 1, c); }
    else if (ch === 'Ü') { px(g, cx, y - 1, c); px(g, cx + 2, y - 1, c); }
    else if (ACENTO[ch]) px(g, cx + 1, y - 1, c);
    cx += MICRO_PASO;
  }
  return w;
  void x0;
}
/** Parte un texto en líneas de microfuente que quepan en `maxW` px (por palabras; una palabra más larga, se corta). */
export function microLineas(text, maxW) {
  const max = Math.max(1, Math.floor((maxW + 1) / MICRO_PASO));
  const out = []; let cur = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    const t = cur ? cur + ' ' + w : w;
    if (t.length <= max) { cur = t; continue; }
    if (cur) out.push(cur);
    cur = w;
    while (cur.length > max) { out.push(cur.slice(0, max)); cur = cur.slice(max); }
  }
  if (cur) out.push(cur);
  return out;
}

// ================================================================== texto sobre un soporte (nunca cortado)
/** ¿Cabe `text` en una caja de w×h? Devuelve { fuente: 'juego' | 'micro', lineas } o null si no cabe ni en 3×5. */
function cabe(text, w, h, o = {}) {
  const pad = o.pad ?? 1;
  const W = w - pad * 2, H = h - pad * 2;
  if (o.fuente !== 'micro') {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (measureText(t) <= W) cur = t; else { if (cur) lines.push(cur); cur = wd; } }
    if (cur) lines.push(cur);
    // cada línea de la fuente del juego ocupa 10 filas (tilde en 0-1, mayúsculas en 3-9) + 1 de interlínea
    if (lines.every(l => measureText(l) <= W) && lines.length * 11 - 1 <= H) return { fuente: 'juego', lineas: lines };
    if (o.fuente === 'juego') return null;
  }
  const ml = microLineas(text, W);
  if (ml.every(l => microW(l) <= W) && ml.length * 7 - 1 <= H && !ml.some(l => l.length * MICRO_PASO - 1 > W)) {
    if (ml.join(' ').replace(/\s+/g, '') === String(text).toUpperCase().replace(/\s+/g, '')) return { fuente: 'micro', lineas: ml };
  }
  return null;
}
/** Texto ENTERO sobre su soporte (caja x, y, w, h): fuente del juego si cabe, si no microfuente 3×5, partido por
 *  palabras. Si no cabe ni así, lo pinta en 3×5 desbordando (nunca recortado) y lo apunta en `registro.problemas`.
 *  o: { color, align: 'center' | 'left', fuente: 'juego' | 'micro', pad, sombra, id } */
export function texto(g, text, x, y, w, h, o = {}) {
  const c = o.color || INK;
  const fit = cabe(text, w, h, o);
  registro.add('texto', x, y, w, h, text);
  const pad = o.pad ?? 1;
  if (!fit) {
    registro.mal(`texto «${text}» no cabe entero en su soporte de ${w}×${h} px${o.id ? ' (' + o.id + ')' : ''}: agranda el soporte o acorta el texto`);
    const ml = microLineas(text, Math.max(8, w - pad * 2));
    ml.forEach((l, i) => micro(g, l, o.align === 'left' ? x + pad : x + (w >> 1), y + pad + i * 7, c, { align: o.align === 'left' ? undefined : 'center', sombra: o.sombra }));
    return false;
  }
  if (fit.fuente === 'juego') {
    const lh = 11, top = y + pad + Math.max(0, ((h - pad * 2) - (fit.lineas.length * lh - 1)) >> 1);
    fit.lineas.forEach((l, i) => label(g, l, o.align === 'left' ? x + pad : x + (w >> 1), top + i * lh, c, o.align === 'left' ? {} : { align: 'center' }));
  } else {
    const lh = 7, top = y + pad + Math.max(0, ((h - pad * 2) - (fit.lineas.length * lh - 2)) >> 1) + 1;
    fit.lineas.forEach((l, i) => micro(g, l, o.align === 'left' ? x + pad : x + (w >> 1), top + i * lh, c, { align: o.align === 'left' ? undefined : 'center', sombra: o.sombra }));
  }
  return true;
}

export function placaW(text, o = {}) { return (o.sinPlanta ? 0 : 11) + 8 + Math.max(measureText(text), o.sub ? microW(o.sub) : 0) + (o.flecha ? 8 : 0); }
export function placaSalaW(room, o = {}) { const S = SALA[room]; return S ? placaW(S.placa, { sub: o.sinSub ? null : S.sub, ...o }) : 0; }
/** Flecha de 6×7: '<' '>' '^' 'v'. */
export function flechaPx(g, x, y, dir, c) {
  const A = {
    '>': ['...#..', '...##.', '#####.', '######', '#####.', '...##.', '...#..'],
    '<': ['..#...', '.##...', '.#####', '######', '.#####', '.##...', '..#...'],
    '^': ['..##..', '.####.', '######', '..##..', '..##..', '..##..', '..##..'],
    'v': ['..##..', '..##..', '..##..', '..##..', '######', '.####.', '..##..'],
  }[dir];
  if (!A) return;
  A.forEach((row, r) => { for (let q = 0; q < row.length; q++) if (row[q] === '#') px(g, x + q, y + r, c); });
}

// ================================================================== números (ENMIENDA E2 §9, B10)
/** Entero con punto de miles SIEMPRE, también con cuatro cifras (1.234), como lo escribe el periódico:
 *  `miles(48531)` → «48.531». (toLocaleString('es-ES') no agrupa las de cuatro cifras.) */
export function miles(n) {
  const v = Math.trunc(Number(n) || 0);
  return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
