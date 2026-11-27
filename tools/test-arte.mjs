#!/usr/bin/env node
// PRUEBA DEL ARTE (docs/ART_GUIDE.md): node tools/test-arte.mjs
//   1. las once salas se pintan en todos sus estados sin errores: en cada punto de la historia (A0 … A3 con Brais
//      libre) la panorámica entera a dos tiempos y, objeto a objeto, cada dibujo en cada uno de sus estados (`sprites`)
//      y visible / oculto (los muebles con `prop` se pintan también ocultos);
//   2. ningún sprite del reparto falla: cada actor y cada variante, en cada animación, dirección y fotograma, pinta algo
//      (y los muñecos dicen dónde tienen la cara: `cabeza`);
//   3. ni rastro del arte viejo: ningún fichero del juego ni de las herramientas lee el parámetro de URL del estilo, el
//      arte de las salas no importa utilidades de tramado/degradado/halo/viñeta, engine/draw.js ya no las tiene, y el
//      fondo pintado de cada sala NO está tramado (medida: la proporción de bloques 2×2 en damero —A B / B A, con A ≠ B,
//      la huella del dithering ordenado— sobre todos los bloques del fondo; tope TRAMA_MAX);
//   4. cada personaje con nombre tiene un color dominante propio (el color más frecuente del TRONCO de su sprite de
//      frente —de los hombros a la cintura—, sin contorno, piel ni pelo): entre cualquier par, ΔE (CIE76) ≥ DE_MIN.
// Sale con 1 si algo falla.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const TRAMA_MAX = 0.015;     // ≤ 1,5 % de bloques en damero: el arte viejo, tramado, daba del 4 al 9 %; el limpio, del 0,2 al 1,1 % (letras y rejillas)
const DE_MIN = 20;

let failures = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (cond) console.log('  ✓ ' + msg); else { failures++; console.log('  ✗ ' + msg); } };

// ---------------------------------------------------------------- 3a. estático: el parámetro y el tramado
console.log('\nNi rastro del arte viejo (estático)');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.name === 'shots' || e.name === 'node_modules') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const fuentes = [...walk(path.join(root, 'content')), ...walk(path.join(root, 'engine')), ...walk(path.join(root, 'tools')), path.join(root, 'index.html')]
  .filter(f => /\.(m?js|html)$/.test(f) && f !== fileURLToPath(import.meta.url));
const PARAM = new RegExp(['\\?ar' + 'te', 'ARTE_' + 'LIMPIO', "get\\('ar" + "te'\\)", 'actors\\.lim' + 'pio', 'lib/ar' + 'te\\.js', 'paper' + 'Doll'].join('|'));
const conParam = fuentes.filter(f => PARAM.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(root, f));
ok(!conParam.length, `ningún fichero lee el parámetro del estilo ni usa el generador viejo (${conParam.join(', ') || 'ninguno'})`);
const TRAMA = /\b(ditherPick|ditherOverlay|gradV|gradH|glow|vignette|noise|paint|bayer|dither|shadowEllipse|lightCone|lightPool|fadeRows|wall|floorTiles|cantoVivo)\b/;
const artes = walk(path.join(root, 'content', 'rooms', 'art')).filter(f => f.endsWith('.js'));
const conTrama = artes.filter(f => { const imp = (fs.readFileSync(f, 'utf8').match(/^import[^;]*;/gm) || []).join('\n'); return TRAMA.test(imp) || /kit\.cantoVivo/.test(fs.readFileSync(f, 'utf8')); }).map(f => path.relative(root, f));
ok(!conTrama.length, `el arte de las salas no importa tramado, degradados, halos ni viñetas (${conTrama.join(', ') || artes.length + ' ficheros limpios'})`);
const draw = fs.readFileSync(path.join(root, 'engine', 'draw.js'), 'utf8');
const sobran = ['dither', 'bayer', 'noise', 'paint', 'lightCone', 'lightPool', 'fadeRows', 'vignette', 'wall', 'floorTiles', 'shadowEllipse'].filter(n => new RegExp('export (function|const) ' + n + '\\b').test(draw));
ok(!sobran.length, `engine/draw.js sin las utilidades de tramado que ya no usa nadie (${sobran.join(', ') || 'ninguna'})`);

// ---------------------------------------------------------------- en el navegador
const server = createServer(root);
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
const consola = [];
page.on('console', m => { if (m.type() === 'error') consola.push(m.text()); });
page.on('pageerror', e => consola.push('pageerror: ' + e.message));
const G = (fn, arg) => page.evaluate(fn, arg);
await page.goto(base);
await page.waitForFunction(() => !!window.__game);
await G(() => { try { localStorage.clear(); } catch (e) { /* */ } __game.skipText(true); });

// ---------------------------------------------------------------- 1. salas × estados
console.log('\nLas salas, en todos sus estados');
const A1 = { intro_vista: true, torno_abierto: true };
const ACTO2 = { ...A1, inigo_presentado: true, chaqueta_cogida: true, acto_2_iniciado: true, cms_vivo: true, reunion_terminada: true, chaqueta_en_lector: true, silla_libre: true };
const ACTO3 = { ...ACTO2, casilla_hueco: true, casilla_firma: true, duelo_maripaz_ganado: true, acto_3_iniciado: true, ruben_encontrado: true, fax_con_papel: true };
const ESCENARIOS = [
  ['A0', { intro_vista: true }], ['A1', A1], ['A2', ACTO2], ['A3', ACTO3],
  ['A3b', { ...ACTO3, ruben_libre: true, sala_abierta: true, duelo_inigo_ganado: true, lector_derribado: true, cena_patrocinada: true }],
];
const SALAS = await G(() => Object.keys(__game.game.content.rooms).filter(r => !r.startsWith('_') && !r.startsWith('demo')));
const tramas = {};
for (const [tag, flags] of ESCENARIOS) {
  await G(() => __game.newGame());
  await G(() => __game.waitIdle());
  await G((F) => { for (const [k, v] of Object.entries(F)) __game.setFlag(k, v); }, flags);
  const res = [];
  for (const room of SALAS) {
    await G((r) => __game.gotoRoom(r), room);
    await G(() => __game.waitIdle());
    res.push(await G(() => {
      const g = __game.game, rt = g.room, W = rt.width, out = { room: rt.def.id, fallos: [], dibujos: 0 };
      const e0 = g.errors.filter(e => !e.warn).length;
      const c2 = document.createElement('canvas'); c2.width = 320; c2.height = 144;
      const x2 = c2.getContext('2d');
      g.speeches.length = 0;
      for (const t of [0, 5300]) for (let x = 0; x < W; x += 320) {
        g.camX = Math.min(x, W - 320); g.time = t;
        try { g.renderRoom(x2); } catch (e) { out.fallos.push(`renderRoom (t ${t}, cámara ${x}): ${e.message}`); }
      }
      // objeto a objeto: cada dibujo, en cada estado de sus `sprites`, visible y oculto
      const L = (rt.def.art && rt.def.art.layout) || {};
      const cv = document.createElement('canvas'); cv.width = W; cv.height = 144; const cg = cv.getContext('2d');
      for (const o of g.roomObjects()) {
        if (!o.draw) continue;
        const estados = Object.keys((L[o.id] && L[o.id].sprites) || { [g.getObjState(o.id).state ?? 'default']: 1 });
        for (const state of estados) for (const visible of [true, false]) {
          out.dibujos++;
          try { o.draw(cg, g.viewFor({ state: state === 'default' ? g.getObjState(o.id).state : state, visible }), 2500); }
          catch (e) { out.fallos.push(`«${o.id}» en el estado «${state}»${visible ? '' : ' (oculto)'}: ${e.message}`); }
        }
      }
      // el fondo pintado (la capa estática): ¿tramado? bloques 2×2 en damero sobre todos los bloques
      if (rt.dirty) g.paintRoom();
      const d = rt.bg.getContext('2d').getImageData(0, 0, W, 144).data;
      const px = (x, y) => { const i = (y * W + x) * 4; return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; };
      let blocks = 0, damero = 0;
      for (let y = 0; y < 143; y++) for (let x = 0; x < W - 1; x++) {
        blocks++;
        const a = px(x, y), b = px(x + 1, y);
        if (a !== b && px(x, y + 1) === b && px(x + 1, y + 1) === a) damero++;
      }
      out.trama = damero / blocks;
      out.fallos.push(...g.errors.filter(e => !e.warn).slice(e0).map(e => 'motor: ' + e.msg));
      return out;
    }));
  }
  for (const r of res) {
    ok(!r.fallos.length, `${tag} ${r.room}: la sala y sus ${r.dibujos} dibujos de objeto, sin errores${r.fallos.length ? ' — ' + r.fallos.slice(0, 3).join(' · ') : ''}`);
    tramas[r.room] = Math.max(tramas[r.room] || 0, r.trama);
  }
}
console.log('\nLos fondos, sin tramado (bloques 2×2 en damero; tope ' + (TRAMA_MAX * 100).toFixed(1) + ' %)');
for (const [room, t] of Object.entries(tramas)) ok(t <= TRAMA_MAX, `${room}: ${(t * 100).toFixed(2)} % de damero`);

// ---------------------------------------------------------------- 2. el reparto
console.log('\nEl reparto: cada sprite, en cada animación, dirección, fotograma y variante');
const rep = await G(async () => {
  const { getFrame } = await import('/engine/sprites.js');
  const A = __game.game.content.actors, out = [];
  const lista = [];
  for (const [id, def] of Object.entries(A)) {
    if (def.sprite) lista.push([id, def.sprite, def]);
    for (const [k, v] of Object.entries(def.variants || {})) if (v.sprite) lista.push([id + ':' + k, v.sprite, def]);
  }
  for (const [key, sp, def] of lista) {
    const fallos = []; let n = 0;
    const dirs = [...(sp.dirs || ['down'])]; if (sp.mirrorLeft) dirs.push('left');
    for (const [anim, a] of Object.entries(sp.anims || { idle: { frames: 1 } })) for (const dir of dirs) for (let f = 0; f < (a.frames || 1); f++) {
      n++;
      try {
        const { canvas } = getFrame(sp, anim, dir, f);
        const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        let op = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) op++;
        if (op < 40) fallos.push(`${anim}/${dir}/${f} casi vacío (${op} px)`);
      } catch (e) { fallos.push(`${anim}/${dir}/${f}: ${e.message}`); }
    }
    const muneco = !!(def.doll && Object.keys(def.doll).length) && !key.startsWith('lector_medio') && !key.startsWith('gertrudis');
    if (muneco && !(sp.cabeza && sp.cabeza.duelo && sp.cabeza.movil)) fallos.push('sin `cabeza` (marcador del duelo / retrato del móvil)');
    out.push({ key, n, fallos });
  }
  return out;
});
ok(rep.length >= 30, `${rep.length} sprites (actores y variantes)`);
const malos = rep.filter(r => r.fallos.length);
ok(!malos.length, `todos pintan en sus ${rep.reduce((s, r) => s + r.n, 0)} fotogramas${malos.length ? ': ' + malos.map(m => m.key + ' (' + m.fallos.slice(0, 2).join('; ') + ')').join(' · ') : ''}`);

// ---------------------------------------------------------------- 4. color dominante propio
console.log('\nColor dominante de cada personaje con nombre (ΔE ≥ ' + DE_MIN + ')');
const dom = await G(async () => {
  const { getFrame } = await import('/engine/sprites.js');
  const A = __game.game.content.actors, out = [];
  for (const [id, def] of Object.entries(A)) {
    const sp = def.sprite, P = sp && sp.params;
    if (!P || def.hotspot === false && !def.portrait || id === 'abuela_remedios') continue;   // solo los muñecos que salen en sala
    const { canvas } = getFrame(sp, 'idle', 'down', 0);
    const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const hex = (i) => '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
    const fuera = new Set([sp.outline, P.skin, P.hair, P.eyes, P.shoes].filter(Boolean).map(c => c.toLowerCase()));
    const cuenta = {};
    // el tronco: de los hombros (bajo la cabeza) a la cintura; getFrame deja 1 px de margen
    const y0 = sp.headY + 4 + (P.cabeza ? P.cabeza[1] : 14) + 2, y1 = sp.hipY + 1;
    for (let y = y0; y <= y1; y++) for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      if (d[i + 3] < 128) continue; const c = hex(i); if (!fuera.has(c)) cuenta[c] = (cuenta[c] || 0) + 1;
    }
    const [c] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || ['#000000'];
    out.push({ id, name: def.name.split(' ')[0], c });
  }
  return out;
});
const lab = (h) => {
  let [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92));
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); [x, y, z] = [f(x), f(y), f(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const dE = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
console.log('  ' + dom.map(d => `${d.name} ${d.c}`).join(' · '));
ok(dom.length >= 20, `${dom.length} personajes con nombre y muñeco`);
const pares = [];
for (let i = 0; i < dom.length; i++) for (let j = i + 1; j < dom.length; j++) pares.push([dE(dom[i].c, dom[j].c), dom[i].name, dom[j].name]);
pares.sort((a, b) => a[0] - b[0]);
const cerca = pares.filter(p => p[0] < DE_MIN);
ok(!cerca.length, `colores dominantes distintos: el par más cercano, ${pares[0][1]}–${pares[0][2]} (ΔE ${pares[0][0].toFixed(1)})${cerca.length ? '; demasiado cerca: ' + cerca.map(p => `${p[1]}–${p[2]} ${p[0].toFixed(1)}`).join(', ') : ''}`);
const bruno = dom.find(d => d.id === 'bruno');
ok(bruno && dom.filter(d => d.id !== 'bruno').every(d => dE(d.c, bruno.c) >= DE_MIN * 1.5), `solo Bruno viste de verde (${bruno && bruno.c}; nadie a menos de ΔE ${DE_MIN * 1.5})`);

ok(!consola.length, `sin errores de consola${consola.length ? ': ' + consola.slice(0, 3).join(' | ') : ''}`);
console.log(`\n${failures ? 'ARTE: ' + failures + ' FALLOS' : 'ARTE: OK'} (${checks} comprobaciones)`);
await browser.close();
server.close();
process.exit(failures ? 1 : 0);
