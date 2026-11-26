// HOJA ([N-FAX]): un tipo de interlocutor del motor. Lo que «dice» un aparato con papel (el fax de Teodoro) no flota
// en un globo: sale impreso en una HOJA que sube por la ranura del aparato, línea a línea, en letra de impresora
// matricial (5×7, mayúsculas, con tildes, «Ñ», «¿ ¡» y «« »»), con sonido por línea; al acabar se arranca («rrrac») y
// cae al montón del suelo. Sin prefijo en pantalla: lo dice la hoja (y su cabecera, según el remitente).
//
//   await api.hoja('fax', ['Con la Benita. La rotativa.', 'No me pide likes.'], opts)   // una hoja por turno
//
// - El ANCLA es el objeto (`hoja: {...}` en su definición de sala): ranura [x, y] (sala), actor que teclea, pila [x, y]
//   adonde caen las hojas, `monton` (flag entero que cuenta las hojas caídas), `estilo` por defecto e `inserto`
//   (dibujo del primer plano: (g, r, t, estado) en coordenadas de pantalla; estado = { tecleando, manos, led,
//   pantalla, tiende, hoja }).
// - Los ESTILOS (por remitente) los registra el contenido en `game.js` → `hojas: { <estilo>: {...} }`: nombre (para el
//   registro), cabecera, membrete (banda arriba), sello (texto del sello rojo), continuo (papel de matricial con borde
//   perforado), papel, tinta, teclea (antes, el actor teclea con dos dedos), marca (flag que se pone al caer una hoja
//   de este estilo al montón).
// - opts: estilo · inserto (primer plano del aparato: api.detalle) · teclea · timbre (llega sola: timbre y
//   «RECIBIENDO») · copias (n hojas iguales: se imprime la primera; las demás caen ya impresas) · lineMs (ms por línea;
//   120 en la sala, 250 en el inserto) · ms (lectura mínima) · desborda (una sola línea que no se parte: lo que pasa de
//   38 caracteres se sale del papel) · cuelga (no se arranca: se queda colgando del aparato hasta la siguiente) ·
//   destino ('pila' | 'aurora_galerada' u otro actor que la coge | 'player' | null: desaparece) · ambient ·
//   borrosas (n renglones que no se leen: una hoja con texto que no se dice) · escala (letra ×n: el «VUELVE» de
//   cuerpo 72) · alArrancar(S) (en el inserto, tras arrancarla: p. ej. el piloto «SIN PAPEL») · conservaColgando.
// - 38 caracteres de ancho (el límite del D2); lo más largo se parte en renglones (salvo `desborda`).
// - Un clic termina de imprimir; otro arranca la hoja y sigue (engine/core.js skipSpeech → `saltar`). En el modo rápido
//   (game.instant) no se dibuja nada: solo se registra y se cuenta en el montón.
// - Registro: cada línea va a `game.log` con who = id del ancla, name = nombre del estilo y tag 'HOJA'.
// - `__game.state().hoja` (engine/main.js): la hoja en pantalla, la pantallita y la que cuelga.
import { rect, hline, vline, frameRect, px } from './draw.js';

export const COLS = 38;            // caracteres por renglón
export const ADV = 6;              // avance de un carácter (5 + 1)
export const LH = 10;              // alto de renglón (2 de tilde + 7 + 1)
const MARGEN = 4;
export const ANCHO = COLS * ADV - 1 + MARGEN * 2;
const LINE_MS = 120, LINE_MS_INSERTO = 250;

// ------------------------------------------------------------------ la letra: matricial 5×7 (+2 filas para la tilde)
const M = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '#####|...#.|..#..|...#.|....#|#...#|.###.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  '.': '.....|.....|.....|.....|.....|.##..|.##..', ',': '.....|.....|.....|.....|.##..|..#..|.#...',
  ':': '.....|.##..|.##..|.....|.##..|.##..|.....', ';': '.....|.##..|.##..|.....|.##..|..#..|.#...',
  '?': '.###.|#...#|....#|...#.|..#..|.....|..#..', '¿': '..#..|.....|..#..|.#...|#....|#...#|.###.',
  '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..', '¡': '..#..|.....|..#..|..#..|..#..|..#..|..#..',
  '-': '.....|.....|.....|.###.|.....|.....|.....', '—': '.....|.....|.....|#####|.....|.....|.....',
  '«': '.....|..#.#|.#.#.|#.#..|.#.#.|..#.#|.....', '»': '.....|#.#..|.#.#.|..#.#|.#.#.|#.#..|.....',
  '"': '.#.#.|.#.#.|.....|.....|.....|.....|.....', "'": '..#..|..#..|.....|.....|.....|.....|.....',
  '(': '...#.|..#..|.#...|.#...|.#...|..#..|...#.', ')': '.#...|..#..|...#.|...#.|...#.|..#..|.#...',
  '/': '.....|....#|...#.|..#..|.#...|#....|.....', '%': '##...|##..#|...#.|..#..|.#...|#..##|...##',
  '€': '..###|.#...|####.|.#...|####.|.#...|..###', '·': '.....|.....|.....|..#..|.....|.....|.....',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....', '=': '.....|.....|#####|.....|#####|.....|.....',
  '*': '.....|..#..|#.#.#|.###.|#.#.#|..#..|.....', '…': '.....|.....|.....|.....|.....|.....|#.#.#',
  '_': '.....|.....|.....|.....|.....|.....|#####', '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
  '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#', '@': '.###.|#...#|..###|.#.#.|.###.|#....|.###.',
  'º': '.###.|.#.#.|.###.|.....|.###.|.....|.....', '°': '.##..|#..#.|.##..|.....|.....|.....|.....',
};
const TILDES = { agudo: ['...#.', '..#..'], grave: ['.#...', '..#..'], dier: ['.#.#.', '.....'], ene: ['.##.#', '#..#.'] };
const COMPUESTAS = { 'Á': ['A', 'agudo'], 'É': ['E', 'agudo'], 'Í': ['I', 'agudo'], 'Ó': ['O', 'agudo'], 'Ú': ['U', 'agudo'],
  'À': ['A', 'grave'], 'È': ['E', 'grave'], 'Ò': ['O', 'grave'], 'Ü': ['U', 'dier'], 'Ï': ['I', 'dier'], 'Ñ': ['N', 'ene'] };
const ALIAS = { '–': '—', '“': '"', '”': '"', '‘': "'", '’': "'", ' ': ' ' };
const GLIFO = new Map();
for (const [ch, s] of Object.entries(M)) GLIFO.set(String(ch), ['.....', '.....', ...s.split('|')]);
for (const [ch, [base, t]] of Object.entries(COMPUESTAS)) GLIFO.set(ch, [...TILDES[t], ...GLIFO.get(base).slice(2)]);

/** Mayúsculas de impresora (es-ES): «ñ» → «Ñ», «á» → «Á»; «ß» y compañía, como vengan. */
export const mayus = (s) => String(s ?? '').toLocaleUpperCase('es-ES');
/** ¿Tiene glifo este carácter (ya en mayúsculas)? (las pruebas lo usan para la legibilidad) */
export const tieneGlifo = (ch) => ch === ' ' || GLIFO.has(ALIAS[ch] || ch);

/** Parte un texto en renglones de `cols` caracteres (monoespaciado; una palabra más larga se corta). */
export function partir(text, cols = COLS) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let l = '';
    for (const w0 of para.split(' ')) {
      let w = w0;
      while (w.length > cols) { if (l) { out.push(l); l = ''; } out.push(w.slice(0, cols)); w = w.slice(cols); }
      const t = l ? l + ' ' + w : w;
      if (t.length <= cols) l = t; else { out.push(l); l = w; }
    }
    out.push(l);
  }
  return out;
}

const cacheLinea = new Map();
/** Un renglón en matricial (lienzo cacheado): `n` caracteres × 6 px, 9 px de alto (2 de tilde + 7). */
function lienzo(text, color) {
  const key = text + '\u0001' + color;
  let c = cacheLinea.get(key);
  if (c) return c;
  const s = [...String(text)];
  c = document.createElement('canvas');
  c.width = Math.max(1, s.length * ADV); c.height = 9;
  const g = c.getContext('2d');
  g.fillStyle = color;
  s.forEach((ch0, i) => {
    const ch = ALIAS[ch0] || ch0;
    if (ch === ' ') return;
    const gl = GLIFO.get(ch) || GLIFO.get('?');
    for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) if (gl[y][x] === '#') g.fillRect(i * ADV + x, y, 1, 1);
  });
  cacheLinea.set(key, c);
  if (cacheLinea.size > 400) cacheLinea.delete(cacheLinea.keys().next().value);
  return c;
}
/** Dibuja `text` en matricial (sin pasarlo a mayúsculas) con la esquina de arriba (fila de tildes) en x, y. */
export function matricial(g, text, x, y, color = '#262019', opts = {}) {
  const c = lienzo(text, color);
  const w = c.width - 1;
  const dx = opts.align === 'center' ? Math.round(x - w / 2) : opts.align === 'right' ? x - w : x;
  g.drawImage(c, Math.round(dx), Math.round(y));
  return w;
}
export const anchoMatricial = (text) => Math.max(0, [...String(text)].length * ADV - 1);

// ------------------------------------------------------------------ estilos y anclas
const ESTILO_BASE = { nombre: null, cabecera: null, membrete: null, sello: null, continuo: false, teclea: false, marca: null,
  papel: '#f3eedd', papelSombra: '#c9c1a6', tinta: '#262019', tintaCabecera: '#7a7262', bandaMembrete: '#2a2a3a', textoMembrete: '#f3eedd' };
export function estilo(game, nombre) {
  const R = (game.G && game.G.hojas) || {};
  return { ...ESTILO_BASE, ...(R[nombre] || {}), id: nombre || 'base' };
}
export function ancla(game, objId) {
  const f = game.findObjectDef(objId);
  if (!f) { game.error('hoja: objeto desconocido ' + objId); return null; }
  const d = f.def, H = d.hoja || {};
  const cx = d.poly ? d.poly.reduce((s, p) => s + p[0], 0) / d.poly.length : d.x + d.w / 2;
  const top = d.poly ? Math.min(...d.poly.map(p => p[1])) : d.y;
  return { id: d.id, ranura: H.ranura || [Math.round(cx), Math.round(top)], pila: H.pila || null, actor: H.actor || null,
    monton: H.monton || null, estilo: H.estilo || null, inserto: H.inserto || null, insertoW: H.insertoW || 244, insertoH: H.insertoH || 104 };
}

// ------------------------------------------------------------------ la hoja en pantalla (un `speech` de estilo 'hoja')
function altoCabecera(E) { return (E.membrete ? 12 : 0) + (E.cabecera ? 12 : 0); }
function altoHoja(H, filas) { return 3 + altoCabecera(H.E) + filas * LH * (H.escala || 1) + (filas ? 1 : 3) + (H.E.sello && filas === H.filas.length ? 14 : 0); }
/** Renglones impresos ahora (la cabecera sale con el primero). */
function impresas(game, sp) {
  const H = sp.hoja;
  if (H.forzado || game.instant) return H.filas.length;
  return Math.max(0, Math.min(H.filas.length, Math.floor((game.time - H.t0) / H.lineMs) + 1));
}
export const impresa = (game, sp) => impresas(game, sp) >= sp.hoja.filas.length;

/** Pinta una hoja con la esquina de arriba en (x, y) y `filas` renglones; devuelve su alto. */
export function pintar(g, H, x, y, filas, o = {}) {
  const E = H.E, w = ANCHO, h = altoHoja(H, filas);
  // sombra dura de 1 px y el papel
  rect(g, x + 1, y + 1, w, h, 'rgba(0,0,0,0.45)');
  rect(g, x, y, w, h, E.papel);
  vline(g, x + w - 1, y, h, E.papelSombra);
  if (E.continuo) {                                    // papel continuo: tiras perforadas a los lados
    for (let yy = y + 2; yy < y + h - 1; yy += 4) { px(g, x + 1, yy, E.papelSombra); px(g, x + w - 3, yy, E.papelSombra); }
    vline(g, x + 4, y, h, E.papelSombra); vline(g, x + w - 6, y, h, E.papelSombra);
  }
  let yy = y + 3;
  if (E.membrete) {
    rect(g, x + 2, yy - 1, w - 4, 11, E.bandaMembrete);
    matricial(g, mayus(E.membrete), x + w / 2, yy, E.textoMembrete, { align: 'center' });
    yy += 12;
  }
  if (E.cabecera) {
    matricial(g, mayus(E.cabecera), x + MARGEN, yy, E.tintaCabecera);
    for (let k = x + MARGEN; k < x + w - MARGEN; k += 2) px(g, k, yy + 10, E.tintaCabecera);   // raya de puntos
    yy += 12;
  }
  for (let i = 0; i < filas; i++) {
    const f = H.filas[i];
    if (f.borrosa) {                                   // renglón que no se lee (la hoja tiene texto, pero no se dice)
      for (let k = 0; k < f.ancho; k += 2) { rect(g, x + MARGEN + k * 3, yy + i * LH + 4, 5, 2, E.papelSombra); }
      continue;
    }
    if (H.escala > 1) {                                // letra grande: el «VUELVE» de cuerpo 72, una letra por hoja
      const c = lienzo(f.text, E.tinta), k = H.escala;
      g.drawImage(c, Math.round(x + (w - c.width * k) / 2), yy + i * LH * k, c.width * k, c.height * k);
      continue;
    }
    matricial(g, f.text, x + MARGEN, yy + i * LH, E.tinta);
    if (f.resto) {                                     // `desborda`: lo que no cabe sigue más allá del borde, y se pierde
      const resto = [...f.resto].slice(0, 5);
      resto.forEach((ch, k) => {
        g.save(); g.globalAlpha = Math.max(0.12, 0.7 - k * 0.15);
        matricial(g, ch, x + w + 1 + k * ADV, yy + i * LH, '#e8e2cc');
        g.restore();
      });
    }
  }
  if (E.sello && filas === H.filas.length) {          // el sello rojo, torcido, en la esquina
    const s = mayus(o.sello || E.sello), sw = anchoMatricial(s) + 6, sx = x + w - sw - 6, sy = y + h - 14;
    g.save(); g.globalAlpha = 0.85;
    frameRect(g, sx, sy, sw, 12, '#b8282a'); frameRect(g, sx + 1, sy + 1, sw - 2, 10, '#d84040');
    matricial(g, s, sx + 3, sy + 1, '#c02a2a');
    g.restore();
  }
  return h;
}
/** La hoja de la sala: sube desde la ranura del ancla; el papel crece con cada renglón (la cabecera, primero). */
export function draw(game, g, sp, cam) {
  const H = sp.hoja;
  if (H.inserto) return;                               // la dibuja el primer plano (drawInserto)
  const n = impresas(game, sp);
  const [rx, ry] = H.A.ranura;
  const sx = Math.round(rx - cam);
  const h = altoHoja(H, n);
  let x = Math.round(Math.max(2, Math.min(318 - ANCHO, sx - ANCHO / 2)));
  let bottom = ry - 5;
  const minTop = (game.hud || game.detalle) ? Math.max(2, game.hudTop) : 2;
  if (bottom - h < minTop) bottom = minTop + h;
  if (bottom < ry - 1) { rect(g, sx - 6, bottom, 12, ry - bottom, H.E.papel); vline(g, sx + 5, bottom, ry - bottom, H.E.papelSombra); }   // la cola: el papel entra en la ranura
  pintar(g, H, x, bottom - h, n);
  H.caja = { x, y: bottom - h, w: ANCHO, h };
}
/** El primer plano del aparato (api.detalle): el dibujo del contenido (ancla.inserto) y, encima, la hoja que sale. */
export function drawInserto(game, g, r, t) {
  const S = game.hojaInserto;
  if (!S) return;
  if (S.A.inserto) { try { S.A.inserto(g, r, t, S); } catch (e) { game.error('hoja: inserto falló: ' + e.message, e); S.A.inserto = null; } }
  else rect(g, r.x, r.y, r.w, r.h, '#2a2620');
  const sp = S.sp;
  if (!sp) return;
  const H = sp.hoja, n = S.arrancada ? H.filas.length : impresas(game, sp);
  const h = altoHoja(H, n);
  const ranY = r.y + r.h - (S.ranuraY || 36);
  const x = Math.round(r.x + (r.w - ANCHO) / 2), dy = S.tiende ? -3 : 0;
  pintar(g, H, x + (S.tiende ? 2 : 0), ranY - h + dy, n);
  H.caja = { x, y: ranY - h + dy, w: ANCHO, h };
}

/** Un clic con la hoja a medio imprimir la termina de imprimir (true: el clic se queda aquí); si ya está, false. */
export function saltar(game, sp) {
  if (!sp || sp.style !== 'hoja' || game.instant) return false;
  const H = sp.hoja;
  if (H.forzado || impresas(game, sp) >= H.filas.length) return false;
  H.forzado = true;
  sp.end = game.time + H.lecturaMs;
  return true;
}

// ------------------------------------------------------------------ caídas, la que cuelga y la pantallita
/** Una hoja arrancada cae (o va a la mano de alguien): dibujo de ~450 ms. */
function caer(game, H, desde, hasta) {
  if (game.instant || !game.room) return;
  (game.hojasCayendo || (game.hojasCayendo = [])).push({ E: H.E, room: game.room.def.id, desde, hasta, t0: game.time, ms: 450 });
}
export function drawCaidas(game, g, cam) {
  const L = game.hojasCayendo;
  if (!L || !L.length) return;
  game.hojasCayendo = L.filter(c => game.time - c.t0 < c.ms && game.room && c.room === game.room.def.id);
  for (const c of game.hojasCayendo) {
    const k = (game.time - c.t0) / c.ms;
    const x = c.desde[0] + (c.hasta[0] - c.desde[0]) * k - cam, y = c.desde[1] + (c.hasta[1] - c.desde[1]) * k * k;
    const w = Math.round(14 - 6 * k), h = Math.max(2, Math.round(10 * Math.abs(Math.cos(k * 5))));   // da vueltas al caer
    rect(g, Math.round(x - w / 2) + 1, Math.round(y - h / 2) + 1, w, h, 'rgba(0,0,0,0.4)');
    rect(g, Math.round(x - w / 2), Math.round(y - h / 2), w, h, c.E.papel);
    if (h > 4) for (let i = 2; i < h - 1; i += 2) hline(g, Math.round(x - w / 2) + 2, Math.round(y - h / 2) + i, Math.max(1, w - 5), c.E.tinta);
  }
}
/** La hoja que se queda colgando del aparato (`cuelga`), hasta la siguiente; y la pantallita («EN MEMORIA: 2»). */
export function drawAparato(game, g, cam) {
  const C = game.hojaColgando, rid = game.room && game.room.def.id;
  if (C && C.room === rid && !game.speeches.some(s => s.style === 'hoja' && s.hoja.A.id === C.id && !s.hoja.inserto)) {
    const [rx, ry] = C.ranura, x = Math.round(rx - cam - 7);
    rect(g, x + 1, ry - 13, 14, 12, 'rgba(0,0,0,0.4)');
    rect(g, x, ry - 14, 14, 13, C.E.papel); vline(g, x + 13, ry - 14, 13, C.E.papelSombra);
    for (let i = 0; i < 3; i++) hline(g, x + 2, ry - 11 + i * 3, 9 - (i & 1) * 3, C.E.tinta);
  }
  const P = game.hojaPantalla;
  if (P && P.room === rid && game.time < P.until) {
    const [rx, ry] = P.ranura, w = anchoMatricial(P.text) + 8, x = Math.round(Math.max(2, Math.min(318 - w, rx - cam - w / 2))), y = ry + 19;   // en el frente de la mesa: no la tapa un globo
    rect(g, x - 1, y - 1, w + 2, 14, '#05090a');
    rect(g, x, y, w, 12, '#0e2a14'); frameRect(g, x, y, w, 12, '#2c5a34');
    matricial(g, P.text, x + 4, y + 2, (Math.floor(game.time / 500) % 2 || !P.parpadea) ? '#8cf49a' : '#4cae5a');
  } else if (P && game.time >= P.until) game.hojaPantalla = null;
}
/** Enciende la pantallita del aparato con `text` durante `ms` (p. ej. «SIN PAPEL · EN MEMORIA: 2»). */
export function pantalla(game, objId, text, ms = 2600, o = {}) {
  const A = ancla(game, objId);
  if (!A || !game.room) return;
  game.log.push({ who: 'aviso', name: null, text: 'Pantalla del ' + objId + ': ' + mayus(text), room: game.room.def.id, t: Math.round(game.time) });
  if (game.instant) return;
  game.hojaPantalla = { id: objId, room: game.room.def.id, ranura: A.ranura, text: mayus(text), until: game.time + ms, parpadea: !!o.parpadea };
}

// ------------------------------------------------------------------ decir: una hoja por turno
function filasDe(lineas, o) {
  if (o.borrosas && !lineas.length) return Array.from({ length: o.borrosas }, (_, i) => ({ text: '', borrosa: true, ancho: i === o.borrosas - 1 ? 24 : 34 + (i % 3) }));
  if (o.desborda) return lineas.map(l => ({ text: [...l].slice(0, COLS).join(''), resto: [...l].slice(COLS).join('') }));
  return lineas.flatMap(l => partir(l).map(t => ({ text: t })));
}
function contar(game, A, E, o) {
  if (!A.monton || o.destino === null || (o.destino && o.destino !== 'pila')) return;
  const f = game.state && game.state.flags;
  if (!f) return;
  f[A.monton] = (Number(f[A.monton]) || 0) + Math.max(1, o.copias || 1);
  if (E.marca) f[E.marca] = true;
}
const dormir = (game, ms) => (game.instant ? Promise.resolve() : game.sleep(ms));
/** Teclea con dos dedos (el actor del ancla, si está en la sala; en el inserto, las manos). */
async function teclear(game, A, S, golpes = 2) {
  const a = A.actor && game.actors[A.actor];
  const enSala = a && game.room && a.room === game.room.def.id;
  if (S) S.tecleando = true;
  for (let i = 0; i < golpes; i++) {
    if (enSala) a.custom = { name: 'reach', until: game.time + 130 };
    game.audio.sfx('tecla');
    await dormir(game, 170);
  }
  if (S) S.tecleando = false;
}
/**
 * La hoja: registra, teclea (si toca), imprime renglón a renglón, espera a que se lea (o al clic) y la arranca.
 * `api` (opcional) abre el primer plano; sin `api` no hay inserto (los murmullos).
 */
export async function decir(game, api, objId, text, o = {}) {
  const A = ancla(game, objId); if (!A) return;
  const E = estilo(game, o.estilo || A.estilo);
  const lineas = (Array.isArray(text) ? text : [text]).filter(l => l != null && l !== '').map(l => (E.mayusculas === false ? String(l) : mayus(l)));
  if (game.mudo > 0 && !o.ambient) return;
  const rid = game.state && game.state.room;
  for (const l of lineas) game.log.push({ who: objId, name: E.nombre, text: l, room: rid, t: Math.round(game.time), tag: 'HOJA' });
  if (!lineas.length && !o.borrosas) game.log.push({ who: 'aviso', name: null, text: 'Hoja en blanco (' + objId + ')', room: rid, t: Math.round(game.time) });
  if (game.hojaColgando && game.hojaColgando.id === objId && !o.ambient && !o.conservaColgando) game.hojaColgando = null;
  if (game.instant) { contar(game, A, E, o); if (o.cuelga) game.hojaColgando = null; return; }
  // una línea de verdad corta el ambiente (como game.speak)
  if (!o.ambient) for (const s of game.speeches.filter(s => s.ambient)) game.endSpeech(s);
  const inserto = !!(o.inserto && api && A.inserto);
  const S = inserto ? (game.hojaInserto = { A, sp: null, colgando: !!(game.hojaColgando && game.hojaColgando.id === objId), tecleando: false, manos: o.manos ?? E.teclea, led: 'verde', pantalla: o.pantalla || E.pantalla || '20:59', tiende: false, arrancada: false, ranuraY: A.insertoRanura }) : null;
  const fase = async () => {
    if (inserto) await dormir(game, 150);
    if (o.timbre) {
      if (S) S.pantalla = 'RECIBIENDO';
      else pantalla(game, objId, 'RECIBIENDO', 1400, { parpadea: true });
      game.audio.sfx('fax_timbre'); await dormir(game, 700);
    }
    if (o.teclea ?? E.teclea) await teclear(game, A, S, o.golpes || 2);
    game.audio.sfx('beep');
    const filas = filasDe(lineas, o);
    const lectura = Math.max(o.ms ? game.timedMs('hoja', lineas.join(' ') || '...', o.ms) : game.speechDuration(lineas.join(' ') || '...'), 900);
    const lineMs = o.lineMs || (inserto ? LINE_MS_INSERTO : LINE_MS);
    const H = { A, E, filas, t0: game.time, lineMs, lecturaMs: lectura, forzado: false, inserto, caja: null, escala: o.escala || 1 };
    const blocking = o.blocking !== false && !o.ambient;
    await new Promise(resolve => {
      const sp = { actor: 'hoja:' + objId, at: null, text: lineas.join(' '), lines: [], color: E.tinta, end: game.time + filas.length * lineMs + lectura,
        blocking, ambient: !!o.ambient, style: 'hoja', hoja: H, tag: null, resolve };
      game.speeches.push(sp);
      if (S) S.sp = sp;
      // la matricial, un «rrrt» por renglón (deja de sonar si un clic la termina)
      (async () => {
        for (let i = 0; i < filas.length; i++) {
          if (H.forzado || !game.speeches.includes(sp)) break;
          game.audio.sfx(E.continuo ? 'matricial' : 'matricial');
          await game.sleep(lineMs);
        }
      })();
    });
    if (o.cuelga) {
      if (S) { S.arrancada = true; await dormir(game, 300); if (o.alArrancar) await o.alArrancar(S); }
      game.hojaColgando = { id: objId, room: rid, ranura: A.ranura, E };
      return;
    }
    // rrrac: la cuchilla; la mano la tiende de lado, sin mirar
    game.audio.sfx('cuchilla');
    if (S) { S.arrancada = true; S.tiende = true; await dormir(game, 280); }
    if (S && o.alArrancar) { try { await o.alArrancar(S); } catch (e) { game.error('hoja: alArrancar falló: ' + e.message, e); } }
    const a = A.actor && game.actors[A.actor];
    if (!S && a && a.room === rid && (o.teclea ?? E.teclea)) a.custom = { name: 'reach', until: game.time + 220 };
    const desde = [A.ranura[0], A.ranura[1] - 20];
    const dest = o.destino === undefined ? 'pila' : o.destino;
    const hasta = dest === 'pila' ? (A.pila || [A.ranura[0], A.ranura[1] + 24])
      : dest && game.actors[dest === 'player' ? game.G.player : dest] ? (() => { const b = game.actors[dest === 'player' ? game.G.player : dest]; return [b.x, b.y - 30]; })() : null;
    if (hasta) {
      const n = Math.max(1, o.copias || 1);
      for (let i = 0; i < n; i++) { caer(game, H, [desde[0] + i * 3, desde[1] - i * 2], [hasta[0] + i * 2, hasta[1] - i]); if (i < n - 1) await dormir(game, 140); }
    }
    contar(game, A, E, { ...o, destino: dest });
  };
  try {
    if (inserto) await api.detalle({ w: A.insertoW, h: A.insertoH, oscurecer: 0.45, draw: (g, r, t) => drawInserto(game, g, r, t) }, async () => { await fase(); });
    else await fase();
  } finally { if (S && game.hojaInserto === S) game.hojaInserto = null; }
}
/** Estado para las pruebas (engine/main.js `state().hoja`). */
export function vista(game) {
  const sp = game.speeches.find(s => s.style === 'hoja');
  return {
    hoja: sp ? { ancla: sp.hoja.A.id, estilo: sp.hoja.E.id, cabecera: sp.hoja.E.cabecera ? mayus(sp.hoja.E.cabecera) : null,
      membrete: sp.hoja.E.membrete ? mayus(sp.hoja.E.membrete) : null, filas: sp.hoja.filas.map(f => f.text), resto: sp.hoja.filas.map(f => f.resto || '').join(''),
      impresas: impresas(game, sp), inserto: !!sp.hoja.inserto, caja: sp.hoja.caja } : null,
    inserto: game.hojaInserto ? { tecleando: !!game.hojaInserto.tecleando, manos: !!game.hojaInserto.manos, pantalla: game.hojaInserto.pantalla, tiende: !!game.hojaInserto.tiende } : null,
    pantalla: game.hojaPantalla && game.time < game.hojaPantalla.until ? game.hojaPantalla.text : null,
    colgando: game.hojaColgando ? game.hojaColgando.id : null,
    cayendo: (game.hojasCayendo || []).length,
  };
}
