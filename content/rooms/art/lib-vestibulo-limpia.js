// ARTE del Vestíbulo. Misma geometría, mismos hotspots, walkboxes,
// entradas, estados (puerta noche/amanecer, cuadro normal/tachado, torno abierto, foto en VACANTE, ficus empujado, pila
// que crece en el Acto II) y posiciones que vestibulo.art.js: aquí solo cambia CÓMO se pinta.
//   · paleta corta: pared de MÁRMOL CREMA con zócalo de pizarra, NOGAL en el núcleo, MOQUETA ROJA tras los tornos y el
//     acero de los tornos; el verde de la planta 0, solo en el filete (Bruno, de verde, se recorta sobre todo);
//   · el único patrón: la baldosa grande del suelo de la entrada (dos grises);
//   · fuera el atrezo mudo: el reloj de pared, el cartel colgado «REDACCIÓN / ASCENSOR» (lo dicen las placas del
//     núcleo), las huellas mojadas, el charco con reflejos, los haces de luz, el «BIENVENIDO» del felpudo y las juntas
//     del panelado. Se queda todo lo que tiene hotspot o un «Mirar» (también el paragüero y el cartel de suelo mojado).
import { rect, hline, vline, line, poly, ellipse, px, label, measureText } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { L, caja, polyC, sombra, nucleo, planta } from './lib-limpio.js';

const C = {
  techo: '#24222c', marmol: '#d4cab4', marmolSh: '#bcb29a', pizarra: '#3c4648', pizarraSh: '#2c3436',
  nogal: '#7a4a2a', nogalSh: '#5c3820', verde: '#3f9a5a',
  baldosa: '#8a8c92', baldosa2: '#9a9ca2', juntaB: '#6a6c72', moqueta: '#8a2a2e', moquetaSh: '#6a1e22',
  acero: '#b4b8c2', aceroSh: '#7c808a', aceroOsc: '#4a4c56', cristal: '#9adcd8',
  noche: '#1c2650', calle: '#2a2a3c', edif: '#3a2c5a', edifSh: '#2a1e44', farola: '#ffb050',
  alba: '#f0a878', albaHi: '#ffd8a0', sol: '#fff4c8', edifAlba: '#8a5a7a',
  papel: '#f4eedc', papelSh: '#d0c8b0', madera: '#8c5631', maderaSh: '#623a1f', maderaHi: '#a86c3e',
  rojo: '#c83030', oro: '#e8b830', oroSh: '#a88018', azul: '#3a6ab0', lcd: '#06180c', verdeLcd: '#5af07a',
};

export function vestibuloLimpia(art, G) {
  const { W, FL, BX, BANK, DOOR, ORG, VAC, CUA, CT, CARTEL_FF, LOGO, isDawn } = G;

  // ---------------------------------------------------------------- fondo
  function fondo(g, view) {
    rect(g, 0, 0, W, 144, C.techo);
    // techo: dos pantallas de fluorescente planas y dos focos cálidos en el núcleo
    rect(g, 0, 13, W, 2, '#4a4652'); hline(g, 0, 15, W, L.ink);
    for (const tx of [40, 140]) { rect(g, tx - 1, 4, 42, 5, L.ink); rect(g, tx, 5, 40, 3, '#eef4e8'); }
    for (const lx of [236, 296]) rect(g, lx - 4, 12, 9, 2, '#ffd890');
    // paredes: mármol (entrada y control) con zócalo de pizarra; nogal liso en el núcleo
    rect(g, 0, 16, 222, FL - 16, C.marmol); rect(g, 0, 16, 222, 3, C.marmolSh);
    rect(g, 0, 78, 222, FL - 78, C.pizarra); rect(g, 0, 77, 222, 2, C.verde); hline(g, 0, 79, 222, L.ink);
    rect(g, 222, 16, W - 222, FL - 16, C.nogal); rect(g, 222, 16, W - 222, 3, C.nogalSh); rect(g, 222, 77, W - 222, 2, '#d8a040');
    rect(g, 0, FL - 2, W, 2, L.ink);
    // suelo: la baldosa grande (el patrón de la sala), la pizarra del control y la moqueta roja tras los tornos
    rect(g, 0, FL, W, 144 - FL, C.baldosa);
    const vpx = 160, vpy = 24, rows = [FL, 101, 110, 121, 134, 150];
    for (let r = 0; r < rows.length - 1; r++) {
      const y0 = rows[r], y1 = Math.min(143, rows[r + 1]);
      for (let k = -14; k < 14; k++) {
        const xa = (y) => Math.round(vpx + (k * 26 - 0) * (y - vpy) / (144 - vpy) + (160 - vpx));
        const xb = (y) => Math.round(vpx + ((k + 1) * 26) * (y - vpy) / (144 - vpy) + (160 - vpx));
        if (((k + r) & 1) === 0) poly(g, [[xa(y0), y0], [xb(y0), y0], [xb(y1), y1], [xa(y1), y1]], C.baldosa2);
      }
    }
    poly(g, [[154, FL], [218, FL], [228, 144], [150, 144]], C.pizarra);
    line(g, 154, FL, 150, 143, C.pizarraSh); line(g, 218, FL, 228, 143, C.pizarraSh);
    poly(g, [[BX(94) + 12, FL], [W, FL], [W, 144], [BX(144) + 12, 144]], C.moqueta);
    line(g, Math.round(BX(94)) + 12, FL, Math.round(BX(144)) + 12, 144, C.oro);
    rect(g, 0, FL, W, 2, L.ink + '80');
    // la franja de seguridad del suelo, a lo largo de los tornos: una línea amarilla lisa
    for (let yy = FL; yy < 144; yy++) rect(g, Math.round(BX(yy)) - 16 - Math.floor((yy - FL) / 16), yy, 2, 1, C.oro);
    // el felpudo del umbral (liso, sin letrero)
    poly(g, [[8, 97], [38, 97], [45, 109], [1, 109]], '#2a2a32'); line(g, 1, 109, 45, 109, C.rojo);
    // pilastras que separan las zonas
    for (const px0 of [43, 153, 216]) { rect(g, px0, 16, 6, FL - 16, C.marmolSh); vline(g, px0, 16, FL - 16, L.ink); vline(g, px0 + 5, 16, FL - 16, L.ink); }
    logo(g); organigrama(g); cuadro(g);
    nucleo(g, 'vestibulo', FL, { sinSuelo: true, pared: C.nogal });
    bancadaAtras(g);
    if (isDawn(view)) { g.save(); g.globalAlpha = 0.12; rect(g, 0, 16, 222, FL - 16, '#ffc890'); g.restore(); }
  }
  function logo(g) {
    // «elincontable.es» en letras de metal, con el «in» colgando torcido de su único tornillo
    const w = (s) => measureText(s, { bold: true }) + 1;
    const tw = w('el') + w('in') + w('contable.es') - 1;
    const x = Math.round(LOGO.cx - tw / 2), y = LOGO.y;
    const xi = x + w('el'), xn = xi + w('i'), xc = xi + w('in');
    for (const [s, tx, dy] of [['el', x, 0], ['i', xi, 1], ['n', xn, 2], ['contable.es', xc, 0]]) {
      label(g, s, tx + 1, y + dy + 1, L.ink, { bold: true });
      label(g, s, tx, y + dy, '#eef0f4', { bold: true });
    }
    px(g, xn + 2, y + 12, C.oro);
    rect(g, x - 4, y + 12, tw + 8, 2, C.maderaSh);
  }
  function organigrama(g) {
    const { x, y, w, h } = ORG;
    caja(g, x - 2, y - 2, w + 4, h + 4, C.madera, C.maderaSh);
    rect(g, x, y, w, h, C.papel);
    kit.micro(g, 'ORGANIGRAMA', x + w / 2, y + 2, L.ink, { align: 'center' });
    // el árbol: cinco filas de casillas (1, 3, 6, 9, 10) unidas por líneas
    const rows = [[1, 9], [3, 13], [6, 17], [9, 21], [10, 25]];
    const pos = rows.map(([cnt, ry]) => { const gap = (w - 4) / cnt; return Array.from({ length: cnt }, (_, i) => [Math.round(x + 2 + gap * i + gap / 2 - 2), ry + y]); });
    for (let r = 1; r < pos.length; r++) for (let i = 0; i < pos[r].length; i++) {
      const par = pos[r - 1][Math.min(pos[r - 1].length - 1, Math.floor(i * pos[r - 1].length / pos[r].length))], c = pos[r][i], my = par[1] + 4;
      vline(g, par[0] + 1, par[1] + 3, my - par[1] - 2, C.aceroSh); hline(g, Math.min(par[0], c[0]) + 1, my, Math.abs(par[0] - c[0]) + 1, C.aceroSh); vline(g, c[0] + 1, my, c[1] - my, C.aceroSh);
    }
    for (const row of pos) for (const [bx, by] of row) { rect(g, bx, by, 4, 3, C.azul); rect(g, bx + 1, by + 1, 2, 1, '#f0c8a0'); }
    const cx = x + w / 2;
    vline(g, cx, y + 28, 3, C.aceroSh);
    caja(g, x + 9, y + 31, w - 18, 16, '#bfe8e0', null);                                     // «DISEÑO Y PRODUCTO», en dos líneas separadas
    kit.micro(g, 'DISEÑO Y', cx, y + 33, L.ink, { align: 'center' }); kit.micro(g, 'PRODUCTO', cx, y + 40, L.ink, { align: 'center' });
    vacante(g, VAC.x, VAC.y, false, 0);
    caja(g, x + 20, y + 18, 34, 9, '#f6e27a', '#c8b450');                                     // el pósit «+EVENTOS» con cinta
    rect(g, x + 19, y + 17, 5, 2, C.acero); rect(g, x + 49, y + 17, 5, 2, C.acero);
    kit.micro(g, '+EVENTOS', x + 22, y + 20, C.rojo);
  }
  function vacante(g, vx, vy, foto, t, drop = 0) {
    caja(g, vx - 1, vy - 1, 26, 13, C.papel, null, { ink: C.rojo });
    if (foto) {
      // la foto del becario con su chicle rosa (y, si resbaló, un píxel más abajo; el chicle, estirado)
      const fy = vy + drop;
      caja(g, vx + 1, fy + 1, 9, 10, '#ffffff', null);
      rect(g, vx + 2, fy + 2, 7, 8, '#8ec4ff'); rect(g, vx + 3, fy + 2, 5, 2, '#7a4020'); rect(g, vx + 3, fy + 4, 5, 3, '#f0bc90');
      px(g, vx + 4, fy + 5, L.ink); px(g, vx + 6, fy + 5, L.ink); rect(g, vx + 2, fy + 8, 7, 2, '#2ec44a');
      rect(g, vx, vy, 2, 2, '#f2a0c8'); if (drop) px(g, vx + 1, vy + 2, '#f2a0c8');
      kit.micro(g, 'VACANTE', vx + 11, vy + 3, '#1c8a3a');
    } else {
      rect(g, vx + 2, vy + 2, 7, 8, C.papelSh); kit.micro(g, '?', vx + 4, vy + 3, C.aceroSh);
      kit.micro(g, 'VACANTE', vx + 11, vy + 3, C.rojo);
    }
  }
  function cuadro(g) {
    // el cuadro de llaves del garaje (la plaza 3, sin llave) y la hoja a lápiz con la línea de sucesión
    const { x, y, w, h } = CUA;
    caja(g, x - 2, y - 2, w + 4, h + 4, C.madera, C.maderaSh);
    rect(g, x, y, w, h, '#2e7a4a'); rect(g, x, y, w, 7, C.rojo);
    kit.micro(g, 'GARAJE', x + w / 2, y + 1, '#ffffff', { align: 'center' });
    const tag = [C.oro, C.papel, C.rojo, '#3aa0a0'];
    for (let i = 0; i < 12; i++) {
      const cx = x + 3 + (i % 4) * 5, cy = y + 10 + Math.floor(i / 4) * 8;
      px(g, cx + 1, cy, C.oro);
      if (i === 2) continue;
      rect(g, cx, cy + 1, 3, 2, C.acero); rect(g, cx, cy + 3, 4, 3, tag[i % tag.length]);
    }
    const sx = x + 1, sy = y + h + 3;
    caja(g, sx, sy, 22, 20, C.papel, C.papelSh);
    kit.micro(g, 'PL. 3', sx + 2, sy + 2, L.ink);
    for (let k = 0; k < 4; k++) { hline(g, sx + 2, sy + 8 + k * 3, 12 + (k * 5) % 7, k % 2 ? C.rojo : C.aceroSh); }
  }
  function tachado(g) {
    const { x, y, h } = CUA, sx = x + 1, sy = y + h + 3;
    line(g, x + 1, y + 8, x + 22, y + 33, C.rojo, 2); line(g, x + 22, y + 8, x + 1, y + 33, C.rojo, 2);
    for (let k = 0; k < 4; k++) hline(g, sx + 2, sy + 4 + k * 3, 18, C.rojo);
    rect(g, sx + 1, sy + 14, 20, 5, '#ffffff'); kit.micro(g, 'PL. 1', sx + 2, sy + 15, L.ink);
  }

  // ---------------------------------------------------------------- tornos
  function bancada(g, b, led) {
    // una bancada de acero: tapa oscura, frente claro con su sombra, la ranura y dos pilotos
    const cx = Math.round(BX(b.y - b.d / 2)), x0 = cx - (b.L >> 1), x1 = x0 + b.L, top = b.y - b.H, sk = Math.round(b.d * 0.6);
    sombra(g, cx + 2, b.y, (b.L >> 1) + 3, 2);
    polyC(g, [[x0 - sk, top - b.d], [x1 - sk, top - b.d], [x1 + 1, top + 1], [x0, top + 1]], C.aceroOsc);
    caja(g, x0, top, b.L, b.H, C.acero, C.aceroSh, { sd: 2 });
    rect(g, x0 + 2, top + 3, b.L - 5, 3, L.ink);
    px(g, x0 + 4, top + 4, led || C.rojo); px(g, x1 - 5, top + 4, led || C.rojo);
    return { x0, x1, top, cx };
  }
  function alas(g, a, b, open, c = C.cristal) {
    const ya = a.y, yb = b.y - b.d, ym = (ya + yb) / 2;
    const hoja = (y0, y1) => {
      const x0 = BX(y0), x1 = BX(y1);
      g.save(); g.globalAlpha = 0.55; poly(g, [[x0, y0 - 28], [x1, y1 - 28], [x1, y1 - 7], [x0, y0 - 7]], c); g.restore();
      line(g, Math.round(x0), y0 - 28, Math.round(x1), y1 - 28, '#e8fffc'); vline(g, Math.round(x1), y1 - 28, 21, L.ink);
    };
    if (!open) { hoja(ya, ym - 0.5); hoja(yb, ym + 0.5); } else { hoja(ya, ya + 1.5); hoja(yb, yb - 1.5); }
  }
  function bancadaAtras(g) {
    const x = BX(95), y1 = BANK[0].y - BANK[0].d;
    g.save(); g.globalAlpha = 0.35; poly(g, [[x, 52], [BX(y1), y1 - 44], [BX(y1), y1 - 16], [x, 93]], C.cristal); g.restore();
    rect(g, Math.round(x) - 1, 50, 3, 46, C.aceroSh);
    bancada(g, BANK[0]);
  }
  function tornoLuces(g, view, t) {
    const open = !!view.flag('torno_abierto');
    const c0 = { x0: Math.round(BX(BANK[0].y - BANK[0].d / 2)) - (BANK[0].L >> 1), top: BANK[0].y - BANK[0].H };
    const ya = 109, ha = 5;
    poly(g, [[BX(ya) - 34, ya], [BX(ya) + 28, ya], [BX(ya + ha) + 30, ya + ha], [BX(ya + ha) - 36, ya + ha]], open ? '#2a9a4a' : '#8a2228');
    if (open) for (let k = 0; k < 3; k++) { const ax = Math.round(BX(111)) - 24 + k * 9; px(g, ax, 111, '#c8ffc8'); px(g, ax - 1, 110, '#c8ffc8'); px(g, ax - 1, 112, '#c8ffc8'); }
    const lx = c0.x0 + 4, ly = c0.top - 11;
    rect(g, lx + 5, ly + 10, 2, 11, C.aceroSh);
    caja(g, lx - 1, ly - 1, 14, 12, open ? '#0e3a1a' : '#2a0808', null);
    const col = open ? C.verdeLcd : '#ff3a30';
    if (open || ((t || 0) % 1400) < 900) {
      if (open) { for (let i = 0; i < 3; i++) rect(g, lx + 2 + i, ly + 5 + i, 2, 1, col); for (let i = 0; i < 6; i++) rect(g, lx + 5 + i, ly + 7 - i, 2, 1, col); }
      else for (let i = 0; i < 7; i++) { rect(g, lx + 2 + i, ly + 1 + i, 2, 1, col); rect(g, lx + 9 - i, ly + 1 + i, 2, 1, col); }
    }
  }
  function torno(g, view) {
    const open = !!view.flag('torno_abierto');
    alas(g, BANK[0], BANK[1], open);
    bancada(g, BANK[1], open ? C.verdeLcd : C.rojo);
  }
  function bancadaDelantera(g) {
    alas(g, BANK[1], BANK[2], false, '#7ac8c4');
    bancada(g, BANK[2]);
    for (let i = 0; i < 26; i++) {                                                          // dos cintas en aspa
      const s = (i >> 1) % 2 ? C.oro : L.ink;
      rect(g, 226 + i, 100 + Math.round(i * 0.8), 1, 3, s); rect(g, 226 + i, 120 - Math.round(i * 0.8), 1, 3, s);
    }
    caja(g, 217, 107, 46, 12, '#ffffff', null, { ink: C.rojo });
    kit.texto(g, 'AVERIADO', 217, 107, 46, 12, { color: C.rojo });
  }

  // ---------------------------------------------------------------- objetos
  function puerta(g, view, t) {
    const dawn = isDawn(view);
    const { x, y, w, h } = DOOR, ix = x + 2, iy = y + 1, iw = w - 4, ih = h - 1;
    caja(g, x - 2, y - 3, w + 4, h + 3, C.acero, C.aceroSh);
    rect(g, ix, iy, iw, ih, dawn ? C.alba : C.noche);
    rect(g, ix, iy + 30, iw, ih - 30, dawn ? C.albaHi : C.calle);
    if (dawn) { ellipse(g, ix + 17, iy + 23, 5, 4, C.sol); }
    rect(g, ix, iy + 16, 12, 30, dawn ? C.edifAlba : C.edif); rect(g, ix + 12, iy + 24, 9, 22, dawn ? '#6a4a6a' : C.edifSh); rect(g, ix + 21, iy + 12, 11, 34, dawn ? C.edifAlba : C.edif);
    if (!dawn) for (const [wx, wy] of [[ix + 3, iy + 20], [ix + 7, iy + 28], [ix + 24, iy + 16], [ix + 28, iy + 26], [ix + 14, iy + 30], [ix + 24, iy + 36]]) rect(g, wx, wy, 2, 2, '#ffd870');
    const lx = ix + 22;                                                                     // la farola
    vline(g, lx, iy + 8, 38, L.ink); hline(g, lx - 3, iy + 8, 4, L.ink); rect(g, lx - 4, iy + 9, 3, 2, dawn ? C.acero : C.farola);
    if (!dawn) { g.save(); g.globalAlpha = 0.25; poly(g, [[lx - 4, iy + 11], [lx - 1, iy + 11], [lx + 6, iy + 46], [lx - 12, iy + 46]], C.farola); g.restore(); }
    rect(g, ix + (iw >> 1) - 1, iy, 2, ih, C.aceroSh); rect(g, ix, iy + 34, iw, 2, C.aceroSh); rect(g, ix, iy + ih - 5, iw, 5, C.aceroSh);
    for (const hx of [ix + (iw >> 1) - 4, ix + (iw >> 1) + 3]) rect(g, hx, iy + 20, 2, 12, C.acero);
    kit.micro(g, 'CIERRE', ix + 3, iy + 5, '#ffffff'); kit.micro(g, '21:00', ix + 3, iy + 12, '#ffffff');
    rect(g, x - 2, FL - 2, w + 4, 2, C.oro);
    if (!dawn) {                                                                            // la lluvia tras el cristal
      g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
      for (let i = 0; i < 18; i++) { const sp = 28 + (i * 7) % 23, yy = ((t || 0) / 1000 * sp + i * 17) % (ih + 8) - 4; g.fillStyle = '#8eb4dc'; g.fillRect(ix + 1 + ((i * 53) % (iw - 2)), Math.floor(iy + yy), 1, 3); }
      g.restore();
    }
  }
  function ficus(g, view, t) {
    const pushed = (view.flag('planta_empujada_n') | 0) >= 1, x = 147, y = 100;
    sombra(g, x, y, 9, 2);
    planta(g, x, y, { h: 44, hoja: '#4aa05a', hojaSh: '#2e7040', maceta: '#3a3a44' });
    if (pushed) {
      const mx = x - 6, my = y - 27;
      caja(g, mx - 1, my - 1, 7, 9, C.acero, C.aceroSh);
      caja(g, mx - 3, my + 9, 13, 7, C.rojo, null); kit.micro(g, 'SEG', mx - 2, my + 10, '#ffffff');
      if (((t || 0) % 1200) < 700) px(g, mx + 2, my - 1, '#ff4030');
    }
  }
  function ibex(g, view, t) {
    const x = 162, y = 22, w = 32, h = 23;
    rect(g, x + 14, y + h, 4, 3, C.aceroOsc);
    caja(g, x - 2, y - 2, w + 4, h + 4, C.aceroOsc, null);
    rect(g, x, y, w, h, C.lcd);
    const T = Math.floor((t || 0) / 700);
    let s = 9 + T % 8; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    let prev = y + 14;
    for (let i = 0; i < 12; i++) {
      const bx = (x + 2 + i * 2.5) | 0, nv = Math.max(y + 7, Math.min(y + h - 7, prev + Math.round((r() - 0.5) * 7)));
      rect(g, bx, Math.min(nv, prev), 2, Math.abs(nv - prev) + 1, nv < prev ? C.verdeLcd : '#ff5040'); prev = nv;
    }
    kit.micro(g, 'IBEX 35', x + 2, y + 1, '#c8ffd0');
    kit.micro(g, T % 2 ? '+0.12%' : '-0.31%', x + w - 25, y + h - 6, T % 2 ? C.verdeLcd : '#ff6a50');
    hline(g, x - 2, y + h + 1, w + 4, T % 2 ? C.verdeLcd : '#ff4a38');
  }
  function altavoz(g) {
    const x = 198, y = 28;
    rect(g, x + 7, y - 7, 2, 5, C.aceroSh);
    caja(g, x, y, 16, 15, C.acero, C.aceroSh);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) rect(g, x + 3 + j * 2, y + 4 + i * 2, 1, 1, C.aceroOsc);
    rect(g, x + 2, y + 10, 12, 4, '#ffffff'); kit.micro(g, 'IBEX', x + 3, y + 9, L.ink);
    // la bufanda del Ibex (verde y roja, en tramos anchos) le tapa la boca y cuelga por un lado
    for (let i = 0; i < 16; i += 4) { rect(g, x + i, y - 2, 4, 5, (i >> 2) % 2 ? C.rojo : '#2a8a3a'); }
    for (let k = 0; k < 14; k += 4) rect(g, x + 11, y + 3 + k, 4, 4, (k >> 2) % 2 ? C.rojo : '#2a8a3a');
    rect(g, x - 1, y - 3, 18, 1, L.ink); vline(g, x + 15, y + 3, 15, L.ink);
  }
  function mostrador(g) {
    const { x, w, y } = CT;
    sombra(g, x + w / 2, 106, w / 2 + 5, 2);
    caja(g, x, y + 4, w, 20, C.madera, C.maderaSh, { sd: 2 });
    for (let i = 0; i < 3; i++) rect(g, x + 3 + i * 15, y + 7, 1, 13, C.maderaSh);
    caja(g, x - 2, y, w + 4, 5, C.maderaHi, C.madera);
    caja(g, x + 1, y + 8, w - 2, 12, C.oro, C.oroSh);
    kit.texto(g, 'SEGURIDAD', x + 1, y + 8, w - 2, 12, { color: L.ink });
  }
  function sobreMostrador(g) {
    const y = CT.y;
    const bx = 182, by = y - 13;                                                            // el buzón de sugerencias
    caja(g, bx, by, 12, 13, '#e8b82c', '#a07818');
    rect(g, bx + 2, by + 3, 8, 2, L.ink); rect(g, bx + 4, by + 1, 5, 3, '#ffffff'); rect(g, bx - 1, by + 8, 2, 3, C.rojo);
    rect(g, 170, y - 2, 10, 2, C.papel); caja(g, 172, y - 6, 7, 5, '#3ab0a8', null);            // libro de firmas y chicles de menta
    const rx = 196, ry = y - 11;                                                            // la radio del Mundial del 82
    caja(g, rx, ry, 13, 11, C.maderaHi, C.madera);
    rect(g, rx + 2, ry + 2, 5, 6, L.ink); rect(g, rx + 8, ry + 2, 4, 1, C.oro); px(g, rx + 9, ry + 5, C.rojo);
    line(g, rx + 11, ry, rx + 13, ry - 5, C.aceroSh);
  }
  function paraguero(g) {
    const x = 52, y = 101;
    sombra(g, x, y, 8, 2);
    for (const [i, c] of [[0, C.rojo], [1, '#2a2a32'], [2, C.azul]]) { const ux = x - 5 + i * 4, tilt = (i - 1) * 2; line(g, ux, y - 8, ux + tilt, y - 26, L.ink, 3); line(g, ux, y - 9, ux + tilt, y - 25, c, 1); line(g, ux + tilt, y - 27, ux + tilt + 3, y - 30, C.madera); }
    polyC(g, [[x - 7, y - 12], [x + 7, y - 12], [x + 6, y], [x - 6, y]], C.acero);
  }
  function sueloMojado(g) {
    const x = 96, y = 112;
    sombra(g, x, y, 7, 2);
    polyC(g, [[x - 5, y - 18], [x + 5, y - 18], [x + 8, y], [x - 8, y]], C.oro);
    rect(g, x - 1, y - 14, 2, 2, L.ink); line(g, x, y - 11, x + 2, y - 7, L.ink); line(g, x + 2, y - 7, x - 1, y - 4, L.ink);
  }
  function pila(g, view) {
    const x = 158, y = CT.y, crece = !!view.flag('acto_2_iniciado');
    caja(g, x, y - 6, 13, 6, C.rojo, '#8a1a1a'); vline(g, x + 6, y - 5, 4, C.oro);
    caja(g, x + 1, y - 11, 10, 6, C.azul, '#22447a'); vline(g, x + 5, y - 10, 4, '#ffffff');
    caja(g, x + 3, y - 15, 7, 5, '#3a9a4a', '#22663a'); px(g, x + 6, y - 16, C.rojo);
    rect(g, x + 9, y - 5, 3, 2, '#ffffff');
    if (!crece) return;
    // el jamón de Hidrovoltia (con su lazo), el roscón del Banco Robledal encima y el sobre de Optimal Brains
    const jx = x - 6, jy = y - 18;
    ellipse(g, jx + 7, jy + 1, 8, 3, L.ink); ellipse(g, jx + 7, jy + 1, 7, 2, '#a84a3a'); rect(g, jx - 2, jy, 3, 2, '#e8d8b8');
    vline(g, jx + 8, jy - 2, 4, C.rojo);
    const rx = jx + 2, ry = jy - 5;
    ellipse(g, rx + 5, ry + 1, 6, 2, L.ink); ellipse(g, rx + 5, ry + 1, 5, 1, '#d49a48'); px(g, rx + 2, ry, C.rojo); px(g, rx + 7, ry, '#3aa040');
    caja(g, x - 3, y - 9, 4, 6, '#ffffff', null);
  }
  function cartelFiestas(g) {
    const { x, y, w, h } = CARTEL_FF;
    line(g, x + 4, 0, x + 6, y, C.aceroSh); line(g, x + w - 4, 0, x + w - 6, y, C.aceroSh);
    caja(g, x, y, w, h, '#b82a30', '#8a1a20');
    kit.micro(g, 'FELICES FIESTAS', x + (w >> 1), y + 1, C.oro, { align: 'center' });
    for (let k = 0; k < 4; k++) { const xx = x + 5 + k * 11; rect(g, xx, y + 8, 8, 3, C.papel); hline(g, xx - 1, y + 9, 10, L.ink); }   // el año, tachado cuatro veces
    rect(g, x + w - 14, y + 7, 10, 4, '#ffffff'); hline(g, x + w - 13, y + 8, 7, C.azul);
  }
  function poste(g) {
    const px0 = 9;
    sombra(g, px0, 138, 6, 2);
    caja(g, px0 - 5, 136, 10, 4, C.acero, C.aceroSh); caja(g, px0 - 2, 112, 5, 25, C.acero, C.aceroSh);
    ellipse(g, px0, 111, 3, 3, L.ink); ellipse(g, px0, 111, 2, 2, C.acero);
    for (let i = 0; i < 20; i++) { const yy = 114 + Math.round(Math.sin(i / 20 * Math.PI) * 5); rect(g, px0 + 3 + i, yy, 1, 2, C.rojo); }
  }

  const Lo = art.layout, sw = (id, o) => ({ ...Lo[id], ...o });
  const layout = {
    ...Lo,
    puerta_calle: sw('puerta_calle', { sprites: { noche: (g, v, t) => puerta(g, v, t), amanecer: (g, v, t) => puerta(g, v, t), default: (g, v, t) => puerta(g, v, t) } }),
    organigrama: sw('organigrama', { draw: (g, v, t) => { if (v.flag('foto_en_organigrama')) vacante(g, VAC.x, VAC.y, true, t, v.flag('vestibulo_foto_resbalo') ? 1 : 0); } }),
    cuadro_plazas: sw('cuadro_plazas', { sprites: { normal: () => {}, default: () => {}, tachado: (g) => tachado(g) } }),
    planta_plastico: sw('planta_plastico', { draw: (g, v, t) => ficus(g, v, t) }),
    pantalla_ibex: sw('pantalla_ibex', { draw: (g, v, t) => ibex(g, v, t) }),
    altavoz_ibex: sw('altavoz_ibex', { draw: (g) => altavoz(g) }),
    radio_celestino: sw('radio_celestino', { draw: (g) => { mostrador(g); sobreMostrador(g); } }),
    torno: sw('torno', { draw: (g, v) => torno(g, v) }),
    torno_luces: sw('torno_luces', { draw: (g, v, t) => tornoLuces(g, v, t) }),
    cartel_fiestas: sw('cartel_fiestas', { draw: (g) => cartelFiestas(g) }),
    torno_bancada: sw('torno_bancada', { draw: (g) => bancadaDelantera(g) }),
    paraguero: sw('paraguero', { draw: (g) => paraguero(g) }),
    cartel_suelo: sw('cartel_suelo', { draw: (g) => sueloMojado(g) }),
    pila_regalos: sw('pila_regalos', { draw: (g, v) => pila(g, v) }),
  };
  return {
    ...art,
    layout,
    draw(g, view) { fondo(g, view); },
    foreground(g) { poste(g); },
    overlay() {},
  };
}
