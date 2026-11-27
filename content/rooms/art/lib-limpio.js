// ARTE (docs/ART_GUIDE.md): piezas comunes para pintar una sala en planos de color.
// Reglas (docs/ART_GUIDE.md, «Arte limpio»): color liso sin tramado ni ruido; UNA sombra por pieza (un tono, abajo y a la
// derecha); contorno oscuro de 1 px en lo que se puede tocar (caja(), contorno()); como mucho UN patrón grande por sala
// (juntas de tabla, baldosa grande, azulejo); rótulos solo los que el juego necesita (placas de destino del kit, carteles
// que un «Mirar» lee). Todo en coordenadas de la sala; nada de esto registra hotspots.
import { PAL, rect, hline, vline, line, poly, ellipse, px, label, measureText } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { nucleoGeom, SALA, PLANTA_DE } from '../../lib/edificio.js';

/** Tinta de los contornos y colores de material comunes (cada sala añade su paleta corta). */
export const L = {
  ink: '#1c120e',
  papel: '#f3ead0', papelSh: '#cdbf9a', texto: '#6a6458', blanco: '#fbf8ee',
  madera: '#8c5631', maderaSh: '#623a1f', maderaHi: '#a86c3e',
  metal: '#9a9ca4', metalSh: '#6a6c74', metalHi: '#c8cad2',
  negro: '#24222a', pantalla: '#1e3a5c', pantallaHi: '#8ec4ff',
  rojo: '#cc2c20', rojoSh: '#8a1a14', laton: '#e2b444', latonSh: '#a37e1e',
  hoja: '#3a8a46', hojaSh: '#24602e', maceta: '#a8542c',
};

/** Caja con contorno oscuro de 1 px y UNA sombra (abajo y a la derecha, `sd` px de ancho). */
export function caja(g, x, y, w, h, c, sh, o = {}) {
  rect(g, x, y, w, h, o.ink || L.ink);
  rect(g, x + 1, y + 1, w - 2, h - 2, c);
  if (sh) { const sd = o.sd || 1; rect(g, x + w - 1 - sd, y + 1, sd, h - 2, sh); rect(g, x + 1, y + h - 2, w - 2, 1, sh); }
}
/** Polígono con contorno: el borde (1 px) y el relleno. */
export function polyC(g, pts, c, ink = L.ink) {
  poly(g, pts, ink);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  poly(g, pts.map(([x, y]) => [x + Math.sign(cx - x), y + Math.sign(cy - y)]), c);
}
/** Sombra de contacto plana: una elipse de un tono, translúcida (sin trama). */
export function sombra(g, cx, cy, rx, ry = 2, alpha = 0.35, c = '#140e1a') {
  g.save(); g.globalAlpha = alpha; ellipse(g, cx, cy, rx, ry, c); g.restore();
}

// ------------------------------------------------------------------ rótulos (los mismos que el kit, sin trama)
/** La placa de destino del kit (kit.placa: mismas medidas, banda de planta, flecha y `sub`), con sombra lisa. */
export function placa(g, x, y, text, o = {}) {
  const planta = String(o.planta ?? '1'), pl = kit.PLANTA[planta] || kit.PLANTA['1'];
  const sub = o.sub || null, flecha = o.flecha || null;
  const tw = Math.max(measureText(text), sub ? kit.microW(sub) : 0);
  const band = o.sinPlanta ? 0 : 11, fw = flecha ? 8 : 0;
  const w = band + 4 + tw + 4 + fw, h = sub ? 20 : 13;
  rect(g, x + 1, y + 1, w, h, '#0c0a14');
  rect(g, x, y, w, h, '#c8c4d8'); rect(g, x + 1, y + 1, w - 2, h - 2, kit.INK);
  if (band) { rect(g, x + 1, y + 1, band - 1, h - 2, pl.c); kit.micro(g, planta, x + 1 + ((band - 1 - kit.microW(planta)) >> 1), y + 4, kit.INK, { registrar: false }); }
  label(g, text, x + band + 4, y + 1, o.color || kit.PAPEL);
  if (sub) kit.micro(g, sub, x + band + 4, y + 13, o.colorSub || '#c8c4d8');
  if (o.depto && kit.DEPTO[o.depto]) hline(g, x + band + 3, y + 11, tw + 2, kit.DEPTO[o.depto].c);
  if (flecha) kit.flechaPx(g, x + w - fw + 1, y + 3, flecha, o.color || kit.PAPEL);
  kit.registro.add('placa', x, y, w, h, text + (sub ? ' / ' + sub : ''));
  return w;
}
export function placaSala(g, x, y, room, o = {}) {
  const S = SALA[room];
  if (!S) return 0;
  return placa(g, x, y, S.placa, { planta: PLANTA_DE[room], sub: o.sinSub ? null : S.sub, depto: S.depto, ...o });
}
/** El rótulo de departamento colgado del techo (kit.rotuloZona), centrado en cx, sin trama. */
export function rotuloZona(g, cx, y, depto, o = {}) {
  const d = kit.DEPTO[depto] || { nombre: String(depto).toUpperCase(), c: '#c8c4d8' };
  const text = o.texto || d.nombre, w = measureText(text) + 10, h = 14, x = Math.round(cx - w / 2);
  const fondo = o.fondo || '#f4f0e4', col = o.colgado ?? y;
  if (col) { vline(g, x + 3, y - col, col, '#6a6c74'); vline(g, x + w - 4, y - col, col, '#6a6c74'); }
  rect(g, x - 1, y - 1, w + 2, h + 2, L.ink); rect(g, x, y, w, h, fondo); rect(g, x, y, w, 2, d.c);
  label(g, text, x + 5, y + 3, o.color || kit.INK);
  kit.registro.add('rotulo', x, y, w, h, text);
  return w;
}
/** El felpudo/umbral del color del destino (kit.umbral), liso: un tono y el canto claro. */
export function umbral(g, x, y, w, h, color, o = {}) {
  const sk = o.sesgo ?? 3;
  poly(g, [[x + sk, y], [x + w - sk, y], [x + w, y + h], [x, y + h]], o.oscuro || mixHex(color, '#2a2a34'));
  hline(g, x + 2, y + h - 1, w - 4, color);
  line(g, x, y + h, x + w, y + h, L.ink);
}

// ------------------------------------------------------------------ arquitectura
/** Techo liso con una moldura y, si se piden, pantallas de fluorescente (planas: tubo claro, sin halo). */
export function techo(g, x, w, { h = 12, c = '#2c2830', moldura = '#4a4450', tubos = [], tubo = '#f4f8e8' } = {}) {
  rect(g, x, 0, w, h, c); rect(g, x, h, w, 2, moldura); hline(g, x, h + 2, w, L.ink);
  for (const tx of tubos) { rect(g, tx - 1, 2, 42, 5, L.ink); rect(g, tx, 3, 40, 3, tubo); }
}
/** Pared lisa con su franja de sombra bajo el techo, filete/moldura y zócalo. */
export function pared(g, x, w, { y = 15, FL = 94, c, sh, zocalo, zocaloH = 22, moldura, rodapie = L.maderaSh } = {}) {
  rect(g, x, y, w, FL - y, c);
  if (sh) rect(g, x, y, w, 3, sh);
  if (zocalo) { rect(g, x, FL - zocaloH, w, zocaloH, zocalo); hline(g, x, FL - zocaloH, w, L.ink); }
  if (moldura) rect(g, x, FL - zocaloH - 2, w, 2, moldura);
  rect(g, x, FL - 3, w, 3, rodapie); hline(g, x, FL, w, L.ink);
}
/** Suelo liso con UNA franja de sombra al pie de la pared y, si se pide, juntas en perspectiva (el patrón de la sala). */
export function suelo(g, x, w, { FL = 94, c, sh, junta, paso = 26, vpx = x + w / 2, vpy = 30, filas = null } = {}) {
  rect(g, x, FL + 1, w, 144 - FL - 1, c);
  if (sh) rect(g, x, FL + 1, w, 3, sh);
  if (junta) {
    const k0 = (FL + 4 - vpy) / (144 - vpy);
    for (let xb = x - 200; xb <= x + w + 200; xb += paso) {
      const x0 = Math.round(vpx + (xb - vpx) * k0);
      if (Math.max(x0, xb) < x - 2 || Math.min(x0, xb) > x + w + 2) continue;
      g.save(); g.beginPath(); g.rect(x, 0, w, 144); g.clip();
      line(g, x0, FL + 4, xb, 143, junta);
      g.restore();
    }
    if (filas) for (const fy of filas) hline(g, x, fy, w, junta);
  }
}
/** Ventana con el cielo de la noche en dos planos (cielo y siluetas de edificios con unas pocas ventanas encendidas). */
export function ventana(g, x, y, w, h, { marco = '#d8dce4', cielo = '#2a3a6a', edif = '#141c34', luz = '#ffd870', parteluz = true } = {}) {
  caja(g, x, y, w, h, cielo, null);
  const base = y + h - 2;
  const tops = [0.45, 0.25, 0.55, 0.35, 0.6];
  const bw = Math.max(6, Math.round((w - 2) / tops.length));
  tops.forEach((t, i) => {
    const bx = x + 1 + i * bw, by = Math.round(y + 2 + (h - 4) * t);
    rect(g, bx, by, Math.min(bw - 1, x + w - 1 - bx), base - by + 1, edif);
    for (let yy = by + 3; yy < base - 2; yy += 6) if (((i + yy) % 3) === 0) rect(g, bx + 2, yy, 2, 2, luz);
  });
  rect(g, x, y, w, 2, marco); rect(g, x, y + h - 3, w, 3, marco);
  if (parteluz) rect(g, x + (w >> 1) - 1, y, 2, h, marco);
  rect(g, x, y, 2, h, marco); rect(g, x + w - 2, y, 2, h, marco);
  hline(g, x - 1, y + h, w + 2, L.ink);
}
/** Hueco de puerta ABIERTA con marco: lo de dentro lo pinta `dentro(g, x, y, w, h)`; felpudo del color del destino. */
export function puertaAbierta(g, x, y, w, h, { marco = L.madera, marcoSh = L.maderaSh, dentro, felpudo } = {}) {
  rect(g, x - 4, y - 4, w + 8, h + 4, L.ink);
  rect(g, x - 3, y - 3, w + 6, h + 3, marco); rect(g, x + w + 1, y - 3, 2, h + 3, marcoSh);
  rect(g, x, y, w, h, '#1a1620');
  if (dentro) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); dentro(g, x, y, w, h); g.restore(); }
  if (felpudo) { const FL = y + h; poly(g, [[x - 1, FL + 1], [x + w + 1, FL + 1], [x + w + 4, FL + 7], [x - 4, FL + 7]], felpudo); hline(g, x - 4, FL + 7, w + 8, L.ink); }
}
/** El núcleo (escaleras y ascensor) de content/lib/edificio.js en planos: misma geometría y mismas placas que
 *  kit.nucleo, sin trama. Devuelve la geometría (nucleoGeom). o: { pared, suelo, metal, sinPared, sinSuelo } */
export function nucleo(g, room, FL, o = {}) {
  const N = nucleoGeom(room, FL, o.width);
  if (!N) return null;
  const [b0, b1] = N.band;
  const P = { pared: o.pared || '#3c4050', suelo: o.suelo || '#4a4c56', metal: o.metal || '#a8aab4', metalSh: o.metalSh || '#7a7c86' };
  if (!o.sinPared) { rect(g, b0, 16, b1 - b0, FL - 16, P.pared); vline(g, N.lado === 'der' ? b0 : b1 - 1, 16, FL - 16, L.ink); }
  if (!o.sinSuelo) poly(g, [[b0, FL + 1], [b1, FL + 1], [b1 + (N.lado === 'der' ? 0 : 6), 144], [b0 - (N.lado === 'der' ? 6 : 0), 144]], P.suelo);
  const planta = { pecera: 1, vestibulo: 0, cpd: -1, ecosistema: 2 }[room] ?? 1;
  const PL = kit.PLANTA[String(planta)] || kit.PLANTA['1'];
  // ascensor: dos hojas de acero lisas con la raya del centro, marco oscuro, indicador y botonera
  const A = N.ascensor.puertas;
  rect(g, A.x - 3, A.y - 3, A.w + 6, A.h + 3, L.ink); rect(g, A.x - 2, A.y - 2, A.w + 4, A.h + 2, P.metalSh);
  rect(g, A.x, A.y, A.w, A.h, P.metal); rect(g, A.x + (A.w >> 1), A.y, A.w - (A.w >> 1), A.h, mixHex(P.metal, P.metalSh));
  vline(g, A.x + (A.w >> 1), A.y, A.h, L.ink);
  rect(g, A.x + (A.w >> 1) - 9, A.y - 12, 18, 8, L.ink);
  kit.micro(g, String(planta), A.x + (A.w >> 1) + 1, A.y - 10, '#ff8a40', { registrar: false });
  const bx = N.lado === 'der' ? A.x - 10 : A.x + A.w + 4, by = A.y + (A.h * 0.42 | 0);
  caja(g, bx, by, 6, 11, P.metal, P.metalSh); px(g, bx + 2, by + 3, '#ffd060');
  rect(g, bx - 1, by - 16, 8, 11, L.ink); rect(g, bx, by - 15, 6, 9, PL.c); rect(g, bx + 2, by - 13, 2, 5, kit.PAPEL);
  umbral(g, A.x - 2, FL + 1, A.w + 4, 5, PL.c);
  // escaleras: peldaños lisos con la nariz amarilla y una barandilla
  const dest = { sube: { '-1': 0, '0': 1, '1': 2 }[String(planta)], baja: { '1': 0, '2': 1 }[String(planta)] };
  const destRoom = { 0: 'vestibulo', 1: 'pecera', 2: 'ecosistema' };
  for (const [dir, E] of Object.entries(N.escaleras)) {
    const [x, y0, w, h0] = E.rect, y = y0 + 2, h = h0 - 2;
    rect(g, x, y, w, h, '#20222c');
    const n = Math.max(4, Math.round(h / 5));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      if (dir === 'sube') {
        const sy = y + h - Math.round((i + 1) * h / n), sx = x + Math.round(t * w * 0.55), sw = w - Math.round(t * w * 0.55);
        rect(g, sx, sy, sw, Math.ceil(h / n), i % 2 ? '#6a6c78' : '#5c5e6a'); hline(g, sx, sy, sw, '#f0c830');
      } else {
        const sy = y + Math.round(i * h / n), sx = x + Math.round(t * 6), sw = w - Math.round(t * 12);
        rect(g, sx, sy, sw, Math.ceil(h / n), i % 2 ? '#3a3c46' : '#30323c'); hline(g, sx, sy, sw, i < n / 2 ? '#f0c830' : '#a08a30');
      }
    }
    const ry = y0 - 4;
    line(g, x - 2, dir === 'sube' ? y + h - 8 : ry + 2, x + w, dir === 'sube' ? ry : ry + 10, P.metal, 2);
    const to = destRoom[dest[dir]];
    if (to) {
      const S = kit.placaSalaW(to, { flecha: '^', sinSub: true });
      const both = N.escaleras.sube && N.escaleras.baja;
      const top = FL - 64, py = both ? (dir === 'sube' ? top - 30 : top - 16) : top - 16;
      const pxx = N.lado === 'der' ? Math.max(N.band[0], N.band[1] - 4 - S) : x;
      placaSala(g, pxx, Math.max(1, py), to, { planta: dest[dir], flecha: dir === 'sube' ? '^' : 'v', sinSub: true });
    }
    umbral(g, x, FL + 1, w, 5, (kit.PLANTA[String(dest[dir])] || PL).c);
  }
  if (N.cerrada) {
    const [x, y, w, h] = N.cerrada.rect;
    caja(g, x, y, w, h, '#6a6c74', '#4a4c54');
    rect(g, x + 4, y + 20, w - 8, 14, '#c83a3a');
    kit.micro(g, 'SOLO', x + (w >> 1), y + 22, kit.PAPEL, { align: 'center' });
    kit.micro(g, 'EVACUAC.', x + (w >> 1), y + 28, kit.PAPEL, { align: 'center' });
  }
  return N;
}
function mixHex(a, b) {
  const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round((v + B[i]) / 2).toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------ muebles y objetos
/** Mesa vista de frente-arriba: tablero (trapecio claro), canto y faldón; `patas` = dos patas a los lados. */
export function mesa(g, x, y, w, { fondo = 6, top = L.maderaHi, frente = L.madera, sh = L.maderaSh, alto = 10, patas = 0 } = {}) {
  polyC(g, [[x + 2, y - 1], [x + w - 2, y - 1], [x + w + 1, y + fondo + 1], [x - 1, y + fondo + 1]], top);
  rect(g, x - 1, y + fondo + 1, w + 2, alto + 1, L.ink); rect(g, x, y + fondo + 1, w, alto - 1, frente);
  rect(g, x, y + fondo + alto - 1, w, 1, sh);
  if (patas) for (const lx of [x + 1, x + w - 4]) { rect(g, lx - 1, y + fondo + alto, 5, patas + 1, L.ink); rect(g, lx, y + fondo + alto, 3, patas, sh); }
}
/** Planta en maceta: tres o cuatro hojas grandes (elipses) de un verde y su sombra. x, y = base de la maceta. */
export function planta(g, x, y, { h = 22, hoja = L.hoja, hojaSh = L.hojaSh, maceta = L.maceta } = {}) {
  caja(g, x - 5, y - 8, 11, 8, maceta, '#7a3a1c');
  const hh = h - 8;
  for (const [dx, dy, rx, ry, c] of [[-4, -0.55, 4, 6, hojaSh], [4, -0.6, 4, 6, hojaSh], [0, -0.8, 4, 7, hoja], [-2, -0.35, 3, 4, hoja], [3, -0.4, 3, 4, hoja]]) {
    ellipse(g, x + dx, y - 8 + Math.round(dy * hh), rx + 1, ry + 1, L.ink);
  }
  for (const [dx, dy, rx, ry, c] of [[-4, -0.55, 4, 6, hojaSh], [4, -0.6, 4, 6, hojaSh], [0, -0.8, 4, 7, hoja], [-2, -0.35, 3, 4, hoja], [3, -0.4, 3, 4, hoja]]) {
    ellipse(g, x + dx, y - 8 + Math.round(dy * hh), rx, ry, c);
  }
}
/** Cartel de papel o cartón con texto que el juego lee (kit.texto: entero o lo apunta la auditoría). */
export function cartel(g, x, y, w, h, texto, { fondo = L.blanco, sh = L.papelSh, color = L.ink, fuente } = {}) {
  caja(g, x, y, w, h, fondo, sh);
  kit.texto(g, texto, x + 2, y + 2, w - 4, h - 4, { color, fuente, pad: 0 });
}
/** Una caja de roscón de Navidad sin abrir (lib-navidad.js, en limpio): caja clara, ventana con el roscón y la rafia. */
export function rosconCaja(g, x, y, { w = 15, h = 7, logo = null } = {}) {
  caja(g, x, y, w, h, '#f6eedc', L.papelSh);
  rect(g, x + 3, y + 2, w - 8, 2, '#d49a48'); px(g, x + 4, y + 2, L.rojo); px(g, x + w - 6, y + 2, '#3aa040');
  vline(g, x + w - 4, y, h, L.rojo); px(g, x + w - 5, y - 1, L.rojo); px(g, x + w - 3, y - 1, L.rojo);
  if (logo) rect(g, x + w - 4, y + 2, 3, 3, logo);
}
/** Espumillón (Navidad) colgado entre x0 y x1 con comba `sag`: tiras de dos tonos, «pelado» (le faltan tramos). */
export function espumillon(g, x0, x1, y, { sag = 4, c = L.laton, sh = L.latonSh, hueco = 4 } = {}) {
  const n = x1 - x0;
  for (let i = 0; i <= n; i++) {
    if ((i >> 3) % hueco === hueco - 1) continue;
    const yy = Math.round(y + Math.sin(i / n * Math.PI) * sag);
    rect(g, x0 + i, yy, 1, 2, (i & 1) ? c : sh);
  }
}
/** Una bola de Navidad colgando de un hilo. */
export function bola(g, x, y, c = L.rojo, hilo = 5) {
  vline(g, x, y, hilo, L.ink); ellipse(g, x, y + hilo + 3, 3, 3, L.ink); ellipse(g, x, y + hilo + 3, 2, 2, c); px(g, x - 1, y + hilo + 2, '#ffffff');
}

// ------------------------------------------------------------------ piezas pequeñas compartidas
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

/** Display de 7 segmentos para números (LED). Cada dígito 5x9. */
export function sevenSeg(g, text, x, y, on, off) {
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  let cx = x;
  for (const ch of String(text)) {
    if (ch === '.' || ch === ',') { rect(g, cx, y + 8, 1, 1, on); cx += 2; continue; }
    const s = SEG[ch] || '';
    const seg = (n, sx, sy, w, h) => rect(g, cx + sx, y + sy, w, h, s.includes(n) ? on : off);
    seg('a', 1, 0, 3, 1); seg('b', 4, 1, 1, 3); seg('c', 4, 5, 1, 3); seg('d', 1, 8, 3, 1);
    seg('e', 0, 5, 1, 3); seg('f', 0, 1, 1, 3); seg('g', 1, 4, 3, 1);
    cx += 6;
  }
  return cx - x;
}
