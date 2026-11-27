// ARTE de la Sala de reuniones «Amazonas» (`sala_amazonas`). Misma
// geometría, mismos hotspots, walkboxes, entradas, estados y posiciones que sala_amazonas.art.js: solo cambia CÓMO se pinta.
//   · paleta corta: pared de selva en VERDE AZULADO apagado (el «Amazonas», que no es el verde de Bruno) con un friso más
//     oscuro y su único patrón: hojas grandes en un tono apenas más claro; moldura y mesa de nogal; moqueta ciruela y la
//     ALFOMBRA DE REUNIÓN roja con su canto dorado. Acentos: el blanco de la pantalla, el burdeos del sillón y el latón;
//   · PENUMBRA del Acto III sin velos: la misma sala con la paleta de noche (planos lisos más oscuros). Siguen claros la
//     pantalla (es la luz), el sillón vacío bajo su downlight y el foco del expositor (un plano de luz liso hasta el suelo,
//     y el charco donde está el Lector Medio, de pie o caído). El motor no oscurece a nadie: los personajes destacan;
//   · cada cosa que un «Mirar» o un diálogo nombra sigue ahí: puerta y placa de Despachos, cartel de SALIDA, la guerra de
//     carteles, el orden del día (tachado tras la huida; 247 y 248 en el Acto III), la tele con sus canales, la pegatina
//     «PULSA 3. NO, LA 2», la caja de cables «14», los catorce botellines, los mini-cruasanes, el planillo bajo Maripaz,
//     el sillón de Gervasio (y la cortinilla que asoma), el proyector, la araña de conferencias, el foco del Lector Medio
//     y el espumillón de Navidad sobre la pantalla;
//   · fuera el atrezo mudo: el reloj, los loros del papel pintado, la lluvia del ventanal, el ficus del primer plano, la
//     caja de suelo, las migas, el polvo del haz del proyector, los halos de los downlights y la viñeta.
import { rect, hline, vline, line, poly, ellipse, px, label } from '../../../engine/draw.js';
import { getFrame } from '../../../engine/sprites.js';
import * as kit from '../../lib/kit.js';
import ACTORS from '../../actors.js';
import { L, caja, polyC, sombra, ventana, puertaAbierta, espumillon, placaSala, umbral } from './lib-limpio.js';

// paleta de día (Actos I-II) y de penumbra (Acto III): las mismas claves, planos más oscuros
const DIA = {
  techo: '#2a2430', moldTecho: '#4a3e48',
  pared: '#3e6e66', paredSh: '#33605a', friso: '#24463f', frisoHoja: '#2f594e', frisoSh: '#1c3a34',
  nogal: '#8c5631', nogalSh: '#623a1f', nogalHi: '#a86c3e', laton: '#e2b444', latonSh: '#a37e1e',
  moqueta: '#3a2a32', moquetaSh: '#2c1f26', alfombra: '#7a2a28', alfombraSh: '#64201f', canto: '#e2b444',
  silla: '#46557a', sillaSh: '#2e3a58', sillon: '#8a2430', sillonSh: '#5e1820', sillonHi: '#a83440',
  papel: '#f3ead0', papelSh: '#cdbf9a', corcho: '#c8945a', corchoSh: '#a87440',
  metal: '#9a9ca4', metalSh: '#6a6c74', marco: '#3a3c46', luzDown: '#fff4d0', vidrio: '#8ad6c8', vidrioSh: '#3a8a80',
  // la guerra de carteles (amarillo, rosa, verde agua, naranja) y Dirección al otro lado de la puerta
  h1: '#f8e040', h2: '#f4c0c8', h3: '#bfe6dc', h4: '#ffb050', dentro: '#6a4a30', dentroSuelo: '#4a3020', posit: '#f8e040', positSh: '#c8a83a',
};
const NOCHE = {
  ...DIA,
  techo: '#141018', moldTecho: '#241c26',
  pared: '#1c3236', paredSh: '#172a2e', friso: '#122226', frisoHoja: '#16292c', frisoSh: '#0e1a1e',
  nogal: '#4e301e', nogalSh: '#341e12', nogalHi: '#5e3a24', laton: '#8a6a28', latonSh: '#5a4418',
  moqueta: '#1a141c', moquetaSh: '#120e14', alfombra: '#3c1820', alfombraSh: '#30121a', canto: '#7a5e24',
  silla: '#262c40', sillaSh: '#1a1e2e', papel: '#7a7466', papelSh: '#5e5a4e', corcho: '#5e4630', corchoSh: '#4a3624',
  metal: '#4e5058', metalSh: '#383a42', marco: '#1e2028', vidrio: '#3e6a64', vidrioSh: '#1e403a',
  h1: '#7a7030', h2: '#7a5a60', h3: '#5a706a', h4: '#7a5a30', dentro: '#3a2a1e', dentroSuelo: '#2a1c14', posit: '#8a8048', positSh: '#6a6234',
};
const LUZ = '#fff0c8';

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export function amazonasLimpia(art, G) {
  const { W, FL, PANT, VENT, TELE, MESA, CAB, TAB, LECTOR_AT, BOT, MARIPAZ_AT } = G;
  const a3 = (v) => !!v.flag('acto_3_iniciado');
  const huida = (v) => !!v.flag('reunion_terminada') && !a3(v);
  const pal = (v) => (a3(v) ? NOCHE : DIA);

  // ---------------------------------------------------------------- fondo
  function techo(g, v, P) {
    rect(g, 0, 0, W, 13, P.techo); rect(g, 0, 13, W, 1, P.moldTecho); hline(g, 0, 14, W, L.ink);
    // downlights; el de la cabecera, más grande (el sillón de Gervasio). En el Acto III, solo queda ese
    for (const x of [52, 214]) { ellipse(g, x, 11, 6, 2, L.ink); ellipse(g, x, 11, 4, 1, a3(v) ? P.metalSh : P.luzDown); }
    ellipse(g, CAB, 11, 8, 3, L.ink); ellipse(g, CAB, 11, 6, 1, a3(v) ? '#d8c890' : P.luzDown);
    // el carril con el foco orientable del expositor (Marketing lo dejó para «su» Lector)
    rect(g, 84, 3, 34, 2, P.metal); hline(g, 84, 5, 34, L.ink); rect(g, 104, 5, 2, 3, P.metalSh);
    polyC(g, [[101, 7], [108, 7], [110, 12], [99, 12]], '#24222a');
    hline(g, 100, 12, 10, a3(v) ? LUZ : P.metalSh);
    // el proyector colgado del techo (su lente, encendida, la pinta el objeto `proyector` en el Acto III)
    rect(g, 182, 0, 2, 4, P.metalSh);
    caja(g, 175, 4, 16, 7, P.papel, P.papelSh); rect(g, 177, 6, 4, 3, '#24222a');
  }
  function pared(g, P) {
    rect(g, 0, 15, W, 45, P.pared); rect(g, 0, 15, W, 3, P.paredSh);
    // el friso bajo la moldura: un plano oscuro liso (las hojas no se leían detrás de la mesa)
    rect(g, 0, 62, W, 30, P.friso);
    rect(g, 0, 62, W, 2, P.frisoSh);
    // moldura de nogal con el filete de latón (Dirección) y el zócalo
    rect(g, 0, 59, W, 1, P.laton); rect(g, 0, 60, W, 2, P.nogal); hline(g, 0, 62, W, L.ink);
    rect(g, 0, 92, W, 4, P.nogal); hline(g, 0, 92, W, L.ink); hline(g, 0, 95, W, L.ink);
  }
  function suelo(g, v, P) {
    rect(g, 0, FL, W, 144 - FL, P.moqueta); rect(g, 0, FL, W, 3, P.moquetaSh);
    // la ALFOMBRA DE REUNIÓN: roja, con el canto dorado y una banda interior (la zona de reunión)
    const q = [[70, 99], [300, 99], [314, 126], [56, 126]];
    poly(g, q, P.alfombra);
    poly(g, [[62, 120], [308, 120], [311, 126], [59, 126]], P.alfombraSh);
    for (const [a, b] of [[q[0], q[1]], [q[3], q[2]], [q[0], q[3]], [q[1], q[2]]]) line(g, a[0], a[1], b[0], b[1], P.canto);
    line(g, 59, 123, 311, 123, P.canto);
    if (huida(v)) {        // la huida: papeles por el suelo, un vaso tumbado y una carpeta abierta
      for (const [x, y] of [[78, 130], [118, 136], [164, 129], [226, 138], [262, 128], [292, 134]]) { caja(g, x, y, 7, 4, P.papel, P.papelSh); hline(g, x + 2, y + 2, 3, L.texto); }
      caja(g, 232, 131, 6, 3, P.vidrio, P.vidrioSh); px(g, 238, 132, '#ffffff');
      polyC(g, [[200, 136], [214, 134], [216, 140], [202, 142]], '#3a6ad0'); hline(g, 204, 138, 9, P.papel);
    }
    umbral(g, 4, 98, 36, 6, kit.DEPTO.direccion.c);
  }
  function puerta(g, P) {
    // la puerta, ABIERTA: al otro lado, Dirección (nogal, la mesa RESERVADO y la lámpara)
    const x = 8, y = 30, w = 28, h = 62;
    puertaAbierta(g, x, y, w, h, {
      marco: P.nogal, marcoSh: P.nogalSh,
      dentro: (gg) => {
        rect(gg, x, y, w, h, P.dentro); rect(gg, x, y + h - 14, w, 14, P.dentroSuelo); hline(gg, x, y + h - 14, w, L.ink);
        caja(gg, x + 4, y + 38, 15, 10, '#a86c3e', '#7a4a28'); caja(gg, x + 7, y + 34, 9, 4, '#f3ead0', null);
        vline(gg, x + 21, y + 20, 18, '#2a1c10'); polyC(gg, [[x + 17, y + 18], [x + 25, y + 18], [x + 26, y + 24], [x + 16, y + 24]], '#e2b444');
      },
    });
    poly(g, [[x + 2, y + h + 1], [x + 9, y + h + 1], [x + 9, y + h + 3], [x, y + h + 3]], P.nogalSh);   // la cuña que la mantiene abierta
    placaSala(g, 4, 14, 'pajarera', { flecha: '<' });
  }
  function cartelSalida(g, P) {
    const x = 44, y = 30, w = 58, h = 26;
    caja(g, x, y, w, h, P.papel, P.papelSh, { ink: '#8a1a14' });
    rect(g, x + 1, y + 1, w - 2, 2, L.rojo);
    label(g, 'SALIDA:', x + (w >> 1), y - 1, L.rojo, { align: 'center' });
    kit.micro(g, 'AL TERMINAR EL', x + (w >> 1), y + 12, L.ink, { align: 'center' });
    kit.micro(g, 'ORDEN DEL DÍA', x + (w >> 1), y + 19, L.ink, { align: 'center' });
    polyC(g, [[x - 7, y + 21], [x - 1, y + 16], [x - 1, y + 26]], L.rojo);                 // la flecha, a la puerta
  }
  function tablon(g, P) {
    // el tablón de corcho con la GUERRA DE CARTELES: una rejilla de hojas iguales, una por cartel del «Mirar» de
    // carteles_amazonas (tazas, «son de Gervasio», vending, reservado, ¿quién?), cada una con UNA línea en microfuente,
    // separadas y enteras. El hueco de abajo a la derecha queda libre: ahí llega la esquina de la mesa.
    const { x, y, w, h } = TAB;
    caja(g, x, y, w, h, P.corcho, P.corchoSh);
    const hojas = [
      [P.h1, 'NO TAZAS', L.ink], [P.papel, 'SON SUYAS', '#2a4a9a'],
      [P.h2, 'NO CAFÉ', L.rojo], [P.h4, 'RESERVADO', L.ink],
      [P.h3, 'QUIÉN?', L.ink],
    ];
    const hw = (w - 6) >> 1, hh = Math.floor((h - 8) / 3);
    hojas.forEach(([c, txt, ink], i) => {
      const hx = x + 2 + (i % 2) * (hw + 2), hy = y + 2 + Math.floor(i / 2) * (hh + 2);
      rect(g, hx, hy, hw, hh, L.ink); rect(g, hx, hy, hw - 1, hh - 1, c);
      kit.texto(g, txt, hx, hy + ((hh - 7) >> 1), hw - 1, 7, { color: ink, fuente: 'micro', pad: 0 });
      px(g, hx + (hw >> 1), hy, L.rojo);
    });
  }
  function pantallaMarco(g, P) {
    const { x, y, w, h } = PANT;
    caja(g, x - 3, y - 3, w + 6, h + 6, P.marco, null);
    caja(g, x + (w >> 1) - 8, y + h + 3, 16, 3, P.metalSh, null);                             // el altavoz de la sala
  }
  function ventanal(g, v, P) {
    const { x, y, w, h } = VENT;
    ventana(g, x, y, w, h, { parteluz: false, marco: a3(v) ? '#5a5c66' : '#d8dce4', cielo: a3(v) ? '#141c34' : '#2a3a6a' });
    // la persiana, a medio bajar
    rect(g, x + 2, y + 2, w - 4, 10, P.papel); for (let k = 0; k < 3; k++) hline(g, x + 2, y + 4 + k * 3, w - 4, P.papelSh);
    hline(g, x + 2, y + 12, w - 4, L.ink);
  }
  function credencia(g, P) {
    const { x, y, w, h } = TELE;
    rect(g, x + (w >> 1) - 1, y + h, 3, 4, P.metalSh);                                        // el brazo de la tele
    const cx = 244, cy = 64;
    sombra(g, cx + 18, FL, 22, 2);
    caja(g, cx, cy, 36, 18, P.nogal, P.nogalSh); hline(g, cx + 1, cy + 1, 34, P.nogalHi);
    vline(g, cx + 17, cy + 3, 13, L.ink); rect(g, cx + 8, cy + 9, 4, 1, P.laton); rect(g, cx + 24, cy + 9, 4, 1, P.laton);
    rect(g, cx + 2, cy + 18, 3, 14, L.ink); rect(g, cx + 31, cy + 18, 3, 14, L.ink);
  }
  function sillaLejana(g, cx, P, o = {}) {
    // silla del lado del fondo, de frente: se le ve el respaldo por encima de la mesa
    const t = FL - 28 + (o.dy || 0), sk = o.giro || 0;
    polyC(g, [[cx - 7 + sk, t], [cx + 7 + sk, t], [cx + 8, t + 17], [cx - 8, t + 17]], P.silla);
    vline(g, cx + 6, t + 2, 14, P.sillaSh);
  }
  function sillasLejanas(g, v, P) {
    [120, 146, 172, 198, 224, 250].forEach((cx, i) => {
      if (huida(v)) { if (i === 2) return; sillaLejana(g, cx + (i % 2 ? 4 : -3), P, { giro: i % 2 ? 2 : -2, dy: i === 4 ? 3 : 0 }); }
      else sillaLejana(g, cx, P);
    });
  }
  function sillon(g) {
    // el sillón de la cabecera (cuero burdeos, respaldo alto con remaches): de Gervasio. Siempre con su luz
    const x = CAB, by = 104, P = DIA;
    sombra(g, x, by, 12, 2);
    caja(g, x - 9, by - 50, 18, 34, P.sillon, P.sillonSh, { sd: 2 });
    hline(g, x - 8, by - 49, 16, P.sillonHi);
    for (let i = 0; i < 5; i++) px(g, x - 6 + i * 3, by - 47, P.laton);
    for (let i = 0; i < 3; i++) hline(g, x - 6, by - 41 + i * 8, 11, P.sillonSh);           // capitoné
    caja(g, x - 10, by - 18, 20, 6, P.sillon, P.sillonSh);
    rect(g, x - 1, by - 12, 3, 8, L.ink); rect(g, x - 7, by - 4, 15, 2, L.ink);
  }
  function cortinilla(g) {
    // [P4] Gervasio, agachado tras su sillón: asoma la cortinilla por el lado
    const x = CAB + 8, y = 74;
    rect(g, x - 1, y, 8, 7, L.ink); rect(g, x, y + 2, 5, 4, '#e0a888');
    hline(g, x - 1, y + 1, 7, '#3a3030'); hline(g, x + 1, y + 3, 4, '#3a3030'); px(g, x + 2, y + 5, L.ink);
  }
  function luzAct3(g, v) {
    // Acto III: el foco del expositor (un plano de luz liso hasta el suelo), su charco (donde está el Lector, de pie o
    // caído) y el charco bajo el sillón vacío. Translúcidos de un tono: sin degradado ni trama
    g.save(); g.globalAlpha = 0.12; poly(g, [[101, 12], [109, 12], [124, 124], [80, 124]], LUZ); g.restore();
    const [lx, ly] = LECTOR_AT;
    g.save(); g.globalAlpha = 0.28;
    if (v.flag('lector_derribado')) ellipse(g, lx + 37, ly + 2, 34, 7, LUZ); else ellipse(g, lx + 4, ly + 1, 20, 5, LUZ);
    ellipse(g, CAB, 104, 14, 3, LUZ);
    g.restore();
  }
  function fondo(g, v) {
    const P = pal(v);
    techo(g, v, P); pared(g, P); suelo(g, v, P);
    puerta(g, P); cartelSalida(g, P); tablon(g, P);
    credencia(g, P); pantallaMarco(g, P); ventanal(g, v, P);
    sillasLejanas(g, v, P); sillon(g);
    if (v.flag('sala_amazonas_gervasio_agachado')) cortinilla(g);
    espumillon(g, 124, 242, 18, { sag: 3, hueco: 4 });                                        // [N1] Navidad, sobre la pantalla
    if (a3(v)) luzAct3(g, v);
  }

  // ---------------------------------------------------------------- la pantalla (orden del día / proyección)
  const DIAPO = { t0: null };
  function drawOrden(g, view, t) {
    const { x, y, w, h } = PANT;
    if (a3(view)) {
      const s248 = /248/.test(String(view.objState('proyector') ?? ''));
      if (s248) { if (DIAPO.t0 == null || t < DIAPO.t0) DIAPO.t0 = t; } else DIAPO.t0 = null;
      if (!s248) {
        // diapositiva 247 de 400: «SINERGIAS EXPONENCIALES: EL VIAJE»
        rect(g, x, y, w, h, '#eef2f4'); rect(g, x, y, w, 10, '#2a5aa8');
        kit.micro(g, 'ELINCONTABLE.ES', x + 3, y + 3, '#f4f0e4');
        label(g, '247/400', x + w - 3, y - 1, '#ffd860', { align: 'right' });
        label(g, 'SINERGIAS', x + (w >> 1), y + 9, '#2a5aa8', { align: 'center' });
        kit.micro(g, 'EXPONENCIALES:', x + (w >> 1), y + 23, L.rojo, { align: 'center' });
        kit.micro(g, 'EL VIAJE', x + (w >> 1), y + 30, L.ink, { align: 'center' });
        for (let i = 0; i < 6; i++) { rect(g, x + 8 + i * 4, y + 35 - ((i * i) >> 2), 3, 3, '#2fa6a0'); rect(g, x + w - 30 + i * 4, y + 35 - ((i * i) >> 2), 3, 3, '#e2b444'); }
        return;
      }
      // la 248: OTRA diapositiva (azul noche, una carretera que se pierde, rótulo dorado): el salto se ve sin leer
      rect(g, x, y, w, 29, '#1c2a58'); rect(g, x, y + 29, w, h - 29, '#4a2a5a'); hline(g, x, y + 29, w, '#e88a60');
      rect(g, x, y, w, 10, '#e2b444');
      kit.micro(g, 'ELINCONTABLE.ES', x + 3, y + 3, L.ink);
      label(g, '248/400', x + w - 3, y - 1, L.rojo, { align: 'right' });
      poly(g, [[x + 48, y + h], [x + 72, y + h], [x + 61, y + 29], [x + 59, y + 29]], '#24222a');
      for (let k = 0; k < 3; k++) rect(g, x + 60, y + 31 + k * 3, 1, 2, '#ffd860');
      label(g, 'EL VIAJE', x + (w >> 1), y + 8, '#ffd860', { align: 'center' });
      label(g, 'CONTINÚA', x + (w >> 1), y + 17, '#ffd860', { align: 'center' });
      const k = DIAPO.t0 == null ? 1 : (t - DIAPO.t0) / 380;
      if (k < 1) { g.save(); g.globalAlpha = 0.85 * (1 - k); g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); g.restore(); }
      return;
    }
    const done = !!view.flag('reunion_terminada');
    rect(g, x, y, w, h, '#f6f2e6'); rect(g, x, y, w, 8, '#2a4a9a');
    kit.micro(g, 'ORDEN DEL DÍA', x + (w >> 1), y + 2, '#f6f2e6', { align: 'center' });
    ['1. PREVISIÓN', '2. PREVISIÓN DE LA PREVISIÓN', '3. SIGUIENTES PASOS'].forEach((s, i) => {
      const ly = y + 12 + i * 9;
      kit.micro(g, s, x + 6, ly, L.ink);
      if (done) hline(g, x + 4, ly + 2, kit.microW(s) + 4, L.rojo);
    });
    if (!done) { ellipse(g, x + w - 14, y + 31, 4, 3, '#8c5631'); ellipse(g, x + w - 14, y + 31, 2, 1, '#f6f2e6'); }   // el cerco del café
    else kit.micro(g, 'FIN', x + w - 16, y + 30, L.rojo);
    if ((Math.floor(t / 700) & 1) === 0) px(g, x + w - 4, y + h - 3, '#39c04a');
  }
  function drawProyector(g, view, t) {
    // Acto III: la lente encendida, el piloto y el haz (dos planos de luz lisos, a los bordes de la pantalla)
    const x = 175, y = 4;
    rect(g, x + 2, y + 2, 4, 3, '#fffbe0');
    px(g, x + 12, y + 2, (Math.floor(t / 500) & 1) ? '#ff4030' : '#8a1a14');
    g.save(); g.globalAlpha = 0.1;
    poly(g, [[x + 3, y + 4], [x + 5, y + 4], [PANT.x + PANT.w, PANT.y + PANT.h], [PANT.x, PANT.y + PANT.h]], '#fffbe8');
    g.restore();
    void view;
  }

  // ---------------------------------------------------------------- la mesa, las sillas cercanas y lo de encima
  function sillaEspaldas(g, cx, by, P, turn = 0) {
    sombra(g, cx + turn, by, 9, 2);
    rect(g, cx - 6, by - 2, 13, 2, L.ink); rect(g, cx - 1, by - 9, 3, 7, L.ink);
    caja(g, cx - 8 + turn, by - 12, 16, 4, P.silla, P.sillaSh);
    caja(g, cx - 7 + turn, by - 26, 14, 15, P.silla, P.sillaSh, { sd: 2 });
  }
  function sillaVolcada(g, x, y, P) {
    sombra(g, x + 10, y + 2, 13, 2);
    caja(g, x, y - 5, 17, 6, P.silla, P.sillaSh);
    caja(g, x + 15, y - 10, 5, 11, P.silla, P.sillaSh);
    for (const dx of [2, 6, 10]) line(g, x + dx, y - 6, x + dx - 1, y - 13, L.ink);
  }
  function mesa(g, view, P, modo) {
    const { fx0, fx1, fy, nx0, nx1, ny, panel } = MESA;
    sombra(g, (nx0 + nx1) / 2, ny + panel + 3, (nx1 - nx0) / 2 + 4, 3);
    polyC(g, [[fx0, fy], [fx1, fy], [nx1, ny], [nx0, ny]], P.nogalHi);
    poly(g, [[fx1 - 40, fy + 1], [fx1 - 1, fy + 1], [nx1 - 2, ny - 1], [nx1 - 48, ny - 1]], modo === 'a3' ? P.nogalHi : '#b87a48');   // la cabecera, bajo su downlight
    // el faldón frontal: tapa las piernas de quien se sienta detrás; el canto de la cabecera
    rect(g, nx0 - 1, ny, nx1 - nx0 + 2, panel + 2, L.ink); rect(g, nx0, ny + 1, nx1 - nx0, panel, P.nogal);
    hline(g, nx0, ny + panel, nx1 - nx0, P.nogalSh);
    for (let x = nx0 + 32; x < nx1 - 10; x += 48) vline(g, x, ny + 2, panel - 2, P.nogalSh);
    polyC(g, [[fx1, fy], [nx1, ny], [nx1, ny + panel + 1], [fx1 + 2, fy + panel - 2]], P.nogalSh);
    // la araña de conferencias (el teléfono de la sala) y una caja de conexión
    ellipse(g, 186, 89, 7, 3, L.ink); ellipse(g, 186, 89, 5, 1, '#3a3a44'); px(g, 186, 88, '#7cf08a');
    caja(g, 231, 91, 6, 3, '#3a3a44', null);
    if (modo === 'reunion') {
      // carpetas, vasos y el portátil de Mercados con su gráfico que baja
      for (const [x, y] of [[178, 85], [256, 88]]) caja(g, x, y, 11, 5, P.papel, P.papelSh);
      for (const x of [175, 227]) caja(g, x, 82, 4, 5, P.vidrio, P.vidrioSh);
      caja(g, 236, 78, 13, 8, '#24222a', null); rect(g, 238, 80, 9, 4, '#cfe4ff'); line(g, 238, 80, 246, 83, L.rojo);
      polyC(g, [[234, 85], [251, 85], [253, 88], [232, 88]], P.metal);
    } else if (modo === 'huida') {
      for (const [x, y] of [[178, 87], [214, 85]]) polyC(g, [[x, y], [x + 11, y - 1], [x + 13, y + 3], [x + 2, y + 4]], P.papel);
      caja(g, 236, 88, 6, 3, P.vidrio, P.vidrioSh); rect(g, 242, 89, 8, 2, P.vidrioSh);
    } else {
      // Acto III: el portátil de Íñigo en el extremo, y su cable hacia el proyector
      caja(g, 229, 79, 16, 8, '#24222a', null); rect(g, 231, 81, 12, 4, '#cfe4ff');
      polyC(g, [[227, 86], [247, 86], [249, 89], [225, 89]], P.metal);
      line(g, 247, 88, 262, 90, L.ink, 2);
    }
    if (modo === 'huida') {
      sillaEspaldas(g, 116, 121, P, -1); sillaEspaldas(g, 190, 125, P, 1); sillaEspaldas(g, 248, 118, P, -1);
      sillaVolcada(g, 146, 122, P);
    } else if (modo === 'a3') for (const cx of [196, 232, 262]) sillaEspaldas(g, cx, 116, P);   // las de la izquierda, apartadas
    else for (const cx of [128, 166, 204, 242]) sillaEspaldas(g, cx, 116, P);
    void view;
  }
  // los catorce botellines: 'en_fila' · 'volando' (el ¡PLOF!) · 'tumbados'
  function botellin(g, bx, by, P) {
    rect(g, bx - 1, by + 1, 5, 10, L.ink);
    rect(g, bx, by + 2, 3, 8, P.vidrio); vline(g, bx + 2, by + 3, 7, P.vidrioSh);
    rect(g, bx + 1, by, 1, 2, P.vidrio); px(g, bx + 1, by - 1, '#ffffff');
    hline(g, bx, by + 5, 3, P.papel);
  }
  function botellinTumbado(g, bx, by, izq, P) {
    rect(g, bx - 1, by - 1, 9, 5, L.ink); rect(g, bx, by, 7, 3, P.vidrio); hline(g, bx, by + 2, 7, P.vidrioSh);
    vline(g, bx + 3, by, 3, P.papel);
    if (izq) { rect(g, bx - 3, by + 1, 2, 1, P.vidrio); px(g, bx - 4, by + 1, '#ffffff'); }
    else { rect(g, bx + 8, by + 1, 2, 1, P.vidrio); px(g, bx + 10, by + 1, '#ffffff'); }
  }
  const VUELO = { t0: null };
  function drawBotellines(g, view, t) {
    const P = pal(view);
    const modo = a3(view) ? 'a3' : huida(view) ? 'huida' : 'reunion';
    mesa(g, view, P, modo);
    const st = String(view.state || 'en_fila');
    if (st === 'volando') {
      if (VUELO.t0 == null || t < VUELO.t0) VUELO.t0 = t;
      const p = Math.min(1, (t - VUELO.t0) / 650);
      for (let i = 0; i < 14; i++) {
        const bx0 = BOT.x + i * 4, dir = (i - 4) / 7, h = 12 + ((i * 7) % 11);
        const x = Math.round(bx0 + dir * 30 * p), y = Math.round(BOT.y - Math.sin(p * Math.PI) * h + (i % 3 === 0 ? p * 30 : p * 4));
        if ((i + Math.floor(t / 70)) & 1) botellin(g, x, y, P); else botellinTumbado(g, x - 2, y + 4, i & 1, P);
      }
      return;
    }
    VUELO.t0 = null;
    if (st === 'tumbados') {
      const r = rng(1406);
      rect(g, 128, 91, 46, 3, P.vidrioSh);                                                    // el charco
      for (let i = 0; i < 10; i++) botellinTumbado(g, 112 + Math.floor(r() * 84), 84 + Math.floor(r() * 9), r() < 0.5, P);
      botellin(g, 182, 82, P);                                                                 // el único que aguanta en pie
      return;
    }
    for (let i = 0; i < 14; i++) botellin(g, BOT.x + i * 4, BOT.y, P);
  }
  function drawBotellinesSuelo(g, view) {
    if (String(view.objState('botellines') || '') !== 'tumbados') return;
    const P = pal(view);
    botellinTumbado(g, 176, 116, false, P); botellinTumbado(g, 196, 130, true, P); botellinTumbado(g, 214, 138, false, P);
  }
  function drawCruasanes(g, view) {
    // la bandeja con los ochenta mini-cruasanes (los que quedan, en montón)
    const P = pal(view), x = 196, y = 85;
    ellipse(g, x + 13, y + 4, 15, 4, L.ink); ellipse(g, x + 13, y + 4, 14, 3, P.metal); ellipse(g, x + 13, y + 3, 12, 2, '#d8dae2');
    for (const [dx, dy] of [[5, 1], [10, 0], [15, 1], [20, 2], [8, 3], [13, 3], [18, 3]]) {
      rect(g, x + dx - 1, y + dy - 1, 6, 4, L.ink); rect(g, x + dx, y + dy, 4, 2, P.laton); px(g, x + dx + 1, y + dy, '#f4d070');
    }
  }
  function drawPlanilloBajo(g, view) {
    const P = pal(view), x = MARIPAZ_AT[0] + 5, y = 81;
    caja(g, x - 1, y - 1, 10, 5, P.papel, P.papelSh); vline(g, x + 3, y, 3, '#2a5aa8'); px(g, x + 6, y + 1, L.rojo);
  }

  // ---------------------------------------------------------------- la tele de videollamadas y la caja de cables
  const LCD = { fondo: '#06140a', verde: '#39ff14', tenue: '#1a7a0a' };
  function teleBuscando(g, sx, sy, sw, sh, t) {
    // nieve en BANDAS horizontales lisas (2 px), que corren; y el rótulo «BUSCA SEÑAL»
    const k = Math.floor((t || 0) / 70), r = rng(k + 7);
    for (let yy = 0; yy < sh; yy += 2) { const v = r(); rect(g, sx, sy + yy, sw, Math.min(2, sh - yy), v < 0.3 ? '#f4f2ea' : v < 0.65 ? '#9a9ca4' : '#3a3c46'); }
    rect(g, sx + 2, sy + 3, sw - 4, 13, '#101018');
    kit.micro(g, 'BUSCA', sx + (sw >> 1), sy + 4, '#f4f2ea', { align: 'center', registrar: false });
    kit.micro(g, 'SEÑAL', sx + (sw >> 1), sy + 10, '#f4f2ea', { align: 'center', registrar: false });
  }
  function teleGertrudis(g, view, sx, sy, sw, sh, t) {
    rect(g, sx, sy, sw, sh, LCD.fondo);
    const f = Math.floor((t || 0) / 200);
    for (let i = 0; i < 12; i++) if ((i * 7 + f * 3) % 5 !== 0) rect(g, sx + 2 + i * 2, sy + 2, 1, 2, LCD.tenue);
    const txt = view.flag('sala_amazonas_atasco') ? 'CONVOCADA · TODA LA EMPRESA EN COPIA · 5 MINUTITOS · '
      : !view.flag('gertrudis_pregunta') ? 'BUENAS NOCHES · SALA AMAZONAS · '
      : 'PREGUNTA DEL PÚBLICO: Y LOS SIGUIENTES PASOS? · ';
    const paso = kit.MICRO_PASO || 4, ancho = [...txt].length * paso, off = Math.floor((t || 0) / 90) % ancho;
    g.save(); g.beginPath(); g.rect(sx + 1, sy + 6, sw - 2, 7); g.clip();
    kit.micro(g, txt + txt, sx + 1 - off, sy + 7, LCD.verde, { registrar: false });
    g.restore();
    rect(g, sx + sw - 7, sy + sh - 5, 4, 3, '#f4f2ea'); px(g, sx + sw - 3, sy + sh - 4, '#f4f2ea');   // la taza
    hline(g, sx + 2, sy + sh - 3, 12, LCD.tenue);
    const on = Math.floor((t || 0) / 400) % 2 === 0;                                          // EN DIRECTO, sobre el marco
    const rw = 46, rx = Math.round(sx + sw / 2 - rw / 2), ry = sy - 9;
    caja(g, rx, ry, rw, 7, '#08060e', null);
    rect(g, rx + 2, ry + 2, 2, 2, on ? '#ff3020' : '#601810');
    kit.micro(g, 'EN DIRECTO', rx + 6, ry + 1, '#ff5040', { registrar: false });
  }
  function teleEntrada1(g, sx, sy, sw, sh, t) {
    // clímax: Celestino en directo desde el vestíbulo (su cara, la del sprite limpio), «ENTR.1» y el piloto rojo
    rect(g, sx, sy, sw, sh, '#2a4a8a'); rect(g, sx, sy + sh - 5, sw, 5, '#8c5631');
    try {
      const sp = ACTORS.celestino.sprite, cv = getFrame(sp, 'idle', 'down', 0).canvas;
      g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
      if (sp.cabeza && sp.cabeza.movil) { const [hx, hy, hw, hh] = sp.cabeza.movil; g.drawImage(cv, hx, hy, hw, hh, Math.round(sx + sw / 2 - hw / 2), sy + 3, hw, hh); }
      else g.drawImage(cv, 0, 12, cv.width, 24, Math.round(sx + sw / 2 - cv.width / 2), sy + 2, cv.width, 24);
      g.restore();
    } catch (e) { /* sin sprite: solo el plató */ }
    rect(g, sx, sy, sw, 6, L.ink);
    kit.micro(g, 'ENTR.1', sx + (sw >> 1) + 2, sy, '#f4f2ea', { align: 'center' });
    if (Math.floor(t / 400) % 2) rect(g, sx + 1, sy + 1, 2, 2, '#ff4030');
  }
  function drawTele(g, view, t) {
    const { x, y, w, h } = TELE, P = pal(view);
    caja(g, x - 2, y - 2, w + 4, h + 4, '#24222a', null);
    const sx = x, sy = y, sw = w, sh = h;
    const est = String(view.objState('tele_amazonas') || view.state || '');
    if (est === 'entrada_1') teleEntrada1(g, sx, sy, sw, sh, t);
    else if (est === 'gertrudis') teleGertrudis(g, view, sx, sy, sw, sh, t);
    else if (est === 'buscando') teleBuscando(g, sx, sy, sw, sh, t);
    else if (a3(view)) {
      rect(g, sx, sy, sw, sh, '#101018'); line(g, sx + 6, sy + sh - 2, sx + 16, sy + 2, '#1c1c28');   // muerta: un reflejo
      px(g, sx + sw - 2, sy + sh + 1, '#5a1410');
    } else {
      const n = Number(view.flag('tele_n')) || 0, m = n === 0 ? 0 : ((n - 1) % 5) + 1;
      if (m === 0) { rect(g, sx, sy, sw, sh, '#2a4a8a'); for (let i = 0; i < 4; i++) rect(g, sx + 3 + (i * 5) % 11, sy + 3 + i * 3, 6 + (i * 5) % 7, 1, '#4a6ab0'); }
      else if (m === 1) { rect(g, sx, sy, sw, sh, '#cdbf9a'); rect(g, sx, sy + 12, sw, 7, '#a89a74'); caja(g, sx + 17, sy + 6, 6, 9, '#3a8a46', null); caja(g, sx + 5, sy + 7, 6, 9, '#2a5aa8', null); ellipse(g, sx + 8, sy + 5, 2, 2, '#f0bc90'); }
      else if (m === 2) { rect(g, sx, sy, sw, sh, '#3a6ad0'); ellipse(g, sx + 9, sy + 7, 4, 3, '#f4f2ea'); ellipse(g, sx + 14, sy + 8, 5, 3, '#dcdad0'); for (let i = 0; i < 5; i++) vline(g, sx + 6 + i * 3, sy + 12, 4, '#cfe4ff'); }
      else if (m === 3) { rect(g, sx, sy, sw, sh, '#2a6a64'); ellipse(g, sx + 13, sy + 8, 4, 5, '#f0bc90'); rect(g, sx + 8, sy + 13, 11, 6, '#cdbf9a'); }
      else if (m === 4) { rect(g, sx, sy, sw, sh, '#1a1a24'); const k = Math.floor(t / 250) % 4; for (let i = 0; i <= k; i++) px(g, sx + 8 + i * 3, sy + 10, '#f4f2ea'); }
      else { rect(g, sx, sy, sw, sh, '#f4f2ea'); rect(g, sx, sy, sw, 5, '#2a5aa8'); kit.micro(g, '400/0', sx + (sw >> 1), sy + 8, L.rojo, { align: 'center' }); rect(g, sx + 10, sy + 15, 9, 3, '#6a6c74'); }
      const lab = ['SEÑAL?', 'ENTR.1', 'ENTR.2', 'ENTR.3', 'BUSCA', 'ENTR.5'][m];
      if (m === 0 || m === 4) kit.micro(g, lab, sx + (sw >> 1), sy + sh - 6, '#f4f2ea', { align: 'center' });
      px(g, sx + sw - 2, sy + sh + 1, '#39c04a');
      // [PA] E5 §2.1 (pista visual): con la cafetera en redes y la reunión en marcha, un puntito verde parpadea cada 4 s
      if (view.flag('cafetera_viral') && !view.flag('reunion_terminada') && ((t || 0) % 4000) < 450) rect(g, sx + sw - 4, sy + 1, 2, 2, '#39ff14');
    }
    // la pegatina legible bajo la pantalla: «PULSA 3. NO, LA 2»
    caja(g, x - 5, y + h + 3, w + 10, 13, P.posit, P.positSh);
    kit.micro(g, 'PULSA 3.', x + (w >> 1), y + h + 4, L.ink, { align: 'center' });
    kit.micro(g, 'NO, LA 2', x + (w >> 1), y + h + 10, L.ink, { align: 'center' });
  }
  function drawCaja(g, view) {
    // la caja de cables desbordada sobre la credencia, con los cables colgando por delante y el «14»
    const P = pal(view), bx = 250, by = 57;
    const cc = ['#24222a', '#9a9ca4', L.rojo, '#3a6ad0', '#e2b444'];
    [[3, 4, 22], [7, -5, 18], [11, 3, 25], [15, -3, 20], [19, 6, 23]].forEach(([dx, dd, len], i) => line(g, bx + dx, by + 7, bx + dx + dd, by + 7 + len - 8, cc[i], 2));
    caja(g, bx, by, 24, 9, P.papel, P.papelSh);
    for (let i = 0; i < 6; i++) rect(g, bx + 3 + i * 3, by - 2, 2, 3, cc[(i + 1) % cc.length]);
    ellipse(g, bx + 6, by + 4, 3, 2, L.rojo); ellipse(g, bx + 6, by + 4, 1, 1, L.ink);
    kit.micro(g, '14', bx + 15, by + 2, L.ink);
  }

  // ---------------------------------------------------------------- layout: misma geometría, otro dibujo
  const Lo = art.layout;
  const layout = {
    ...Lo,
    orden_del_dia: { ...Lo.orden_del_dia, draw: drawOrden },
    proyector: { ...Lo.proyector, draw: drawProyector },
    planillo_bajo_maripaz: { ...Lo.planillo_bajo_maripaz, draw: drawPlanilloBajo },
    botellines: { ...Lo.botellines, draw: drawBotellines },
    minicruasanes: { ...Lo.minicruasanes, draw: drawCruasanes },
    tele_amazonas: { ...Lo.tele_amazonas, draw: drawTele },
    caja_cables: { ...Lo.caja_cables, draw: drawCaja },
  };
  return {
    ...art,
    layout,
    draw: fondo,
    foreground() {},
    animate(g, view) { drawBotellinesSuelo(g, view); },
    // la penumbra del Acto III la pinta el fondo con su paleta de noche (planos lisos): el motor no pone velo
    penumbra: () => null,
  };
}

/** Plano detalle del clímax (7.4), en limpio: el reverso del cartón caído con la pegatina «Atrezo – Focus group 2014». */
export function detalleAtrezoLimpio(g, r) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#3c1820');                                                              // la alfombra, de noche
  const cx = x + 8, cy = y + 10, cw = w - 16, ch = h - 22;
  caja(g, cx, cy, cw, ch, '#cdbb8e', '#a8946a', { sd: 2 });
  for (let i = 12; i < cw - 4; i += 18) vline(g, cx + i, cy + 1, ch - 3, '#bfac80');
  caja(g, cx + cw - 22, cy + ch - 10, 18, 6, '#a8946a', null);
  const px0 = cx + 10, py0 = cy + 8, pw = cw - 20, ph = 30;
  caja(g, px0, py0, pw, ph, '#fbfaf2', '#d8d2c0');
  rect(g, px0 + 1, py0 + 1, pw - 2, 3, L.rojo);
  label(g, 'ATREZO', px0 + (pw >> 1), py0 + 4, L.rojo, { align: 'center' });
  label(g, 'FOCUS GROUP 2014', px0 + (pw >> 1), py0 + 16, L.ink, { align: 'center' });
  rect(g, px0 - 3, py0 - 2, 10, 4, '#ece2a8'); rect(g, px0 + pw - 7, py0 + ph - 2, 10, 4, '#ece2a8');   // el celo
}
