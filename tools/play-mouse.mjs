#!/usr/bin/env node
// PARTIDA CON RATÓN REAL (QA): juega la partida ENTERA (pasos 1-49 de la ENMIENDA E6 §7.2: Actos I-III, los cuatro duelos,
// el clímax y el final) SOLO con
// eventos de ratón reales sobre el canvas (clic en verbo, clic en objeto / icono del inventario, clic en opciones de
// diálogo con sus flechas de scroll, clic derecho = verbo por defecto, clics para pasar los globos). `window.__game` solo
// se LEE para calcular dónde hacer clic (geometría de los hotspots) y para comprobar resultados.
// Detecta: hotspots inalcanzables o tapados por otro, puntos walkTo fuera del suelo, menús de diálogo que no caben y no
// se pueden desplazar, y entrada bloqueada (ocupado sin hablar ni andar).
// Además, AUDITORÍA DE GEOMETRÍA de TODAS las salas en cada estado de acto: para cada hotspot y PNJ visible, que su punto
// de aproximación esté en el suelo y sea alcanzable desde cada entrada de la sala, y que su área no quede tapada entera
// por otro hotspot (o PNJ).
//   node tools/play-mouse.mjs                    todo
//   node tools/play-mouse.mjs --solo=geometria   solo la auditoría      (--solo=raton: solo la partida)
//   (C) y cada PNJ con Hablar sigue visible (≥ 80 % de cabeza y torso) con Bruno de pie en su punto de conversación
//   node tools/play-mouse.mjs --lento            capturas de cada paso en tools/shots/raton-*.png
//   node tools/play-mouse.mjs --solo=raton --hasta=28   la partida con ratón solo hasta ese paso (depuración)
//   node tools/play-mouse.mjs --solo=raton --alt   (o --alt2) la partida con ratón en el orden alternativo de walk-data
// ENMIENDA E5 §7.4: el submenú de atajos del ascensor (clic en la sala de llegada), el apagón jugable (paso 20: se espera
// a que vuelva la luz), el regletero (21), el atasco (29; [guion3 t2] ya se resuelve solo), el menú de columnas (46)
// y la señal tras el clímax (se espera la primera megafonía). Capturas de esos momentos, siempre: tools/shots/e5-raton-*.png.
// ENMIENDA E6 §11.1: el paso 28 con clic en la tele y en sus dos opciones (sin pisar el Vending), el atasco anunciado
// («¿Necesitan ayuda?»; [guion3 t2] se resuelve solo); D2 (36) con la réplica larga (no cabe, no es fallo) y luego la corta;
// D3 (46) con la frase a medias; [P12] la silla del armario (42), con captura. Capturas: tools/shots/e6-raton-*.png.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { STEPS, ALT, ALT2, paso } from './walk-data.mjs';
import { createRunner, FAREWELLS, StepFail, fail } from './walk-lib.mjs';
import { auditRoom } from './geo-audit.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
fs.mkdirSync(path.join(here, 'shots'), { recursive: true });

const server = createServer(path.resolve(here, '..'));
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
const consoleErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
const R = createRunner(page);
const G = R.G;
const state = () => G(() => __game.state());
const wait = (ms) => page.waitForTimeout(ms);
const norm = s => String(s).toLowerCase().replace(/[«»"“”'’]/g, '').replace(/\s+/g, ' ').trim();
let failures = 0, checks = 0;
const ok = (c, m) => { checks++; if (c) console.log('  ✓ ' + m); else { failures++; console.log('  ✗ ' + m); } };

// ================================================================== AUDITORÍA DE GEOMETRÍA (en la página)
async function auditCurrentRoom(tag) {
  return G(auditRoom, { tag, estricto: !!args.estricto, kit: base + 'content/lib/kit.js' });
}
const ROOMS = ['vestibulo', 'pecera', 'office', 'catacumba', 'pajarera', 'sala_amazonas', 'ecosistema', 'eventos', 'administracion', 'cpd'];
async function auditAllRooms(tag) {
  await G(() => __game.save('geo'));
  const issues = [], warns = []; let n = 0;
  for (const room of (args.sala ? String(args.sala).split(',') : ROOMS)) {
    await G(() => __game.load('geo'));
    await G(async (room) => {
      const g = __game.game; g.state.room = room;
      await g.runScript(async () => { await g.enterRoom(room, null, { restore: true }); }, { label: 'auditoría' });
      const e0 = Object.values(g.room.def.entries || {})[0]; const e = Array.isArray(e0) ? { x: e0[0], y: e0[1] } : e0;
      g.player.room = room; g.player.x = e.x; g.player.y = e.y;
    }, room);
    await G(() => __game.waitIdle());
    const r = await auditCurrentRoom(tag);
    n += r.n; issues.push(...r.issues); warns.push(...r.avisos);
    if (args.vis) console.log(`    ${tag} ${room}: ${r.vis.join(' · ')}`);
  }
  await G(() => __game.load('geo'));
  ok(!issues.length, `${tag}: ${n} hotspots/PNJ — suelo, alcance desde cada entrada, cobertura y PNJ visibles/clicables${issues.length ? '\n      ' + issues.join('\n      ') : ''}`);
  if (warns.length) console.log(`    (${warns.length} avisos de las reglas del rediseño en salas aún no rediseñadas${args.avisos ? ':\n      ' + warns.join('\n      ') : '; --avisos para verlos'})`);
}

// ================================================================== RATÓN REAL
const SAFE = [302, 147];                 // punto del panel que nunca hace nada salvo pasar el globo (si hay uno)
async function vclick(x, y, button = 'left') {
  const p = await G(([x, y]) => __game.virtualToClient(x, y), [x, y]);
  await page.mouse.move(p.x, p.y);
  await wait(35);
  await page.mouse.click(p.x, p.y, { button });
  await wait(45);
}
let maxOptLines = 0, scrolledMenus = 0;
// E2 §4.2: los anuncios de Maripaz se cierran como lo haría un jugador, sin modo rápido: clic real en la «×» (3 px, luego
// 1 px), y sin «×» (3.ª vez y el anuncio de entrada) un clic durante la cuenta atrás (que NO debe cerrarlo) y otro al
// acabar. `anuncios` cuenta lo visto para el resumen.
const anuncios = { x: [], bloqueoRespetado: 0, bloqueoRoto: 0, cuentas: [] };
let detalleVisto = null;
// E6: capturas de los momentos nuevos, tomadas ANTES de pasar el globo con un clic (cursor fuera del lienzo).
// `cond` se evalúa en la página en cada vuelta de `settle`; cada una se captura una sola vez.
const MOMENTOS = [
  ['tele-buenas-noches', "__game.game.speeches.some(s => s.text === 'BUENAS NOCHES, SALA AMAZONAS.')"],
  ['necesitan-ayuda', "__game.game.speeches.some(s => s.text === '¿Necesitan ayuda?')"],
  ['d2-menu-cabe', "(() => { const d = __game.state().duel; return !!(d && d.id === 'teodoro' && d.optionPairs && d.optionPairs.includes('larga') && __game.game.choice); })()"],
  ['d2-larga-cortada', "(() => { const d = __game.state().duel; return !!(d && d.phase === 'larga'); })()"],
  ['d2-no-cabe', "__game.game.speeches.some(s => /NO CABE/.test(s.text))"],
  ['d3-frase-a-medias', "(() => { const d = __game.state().duel; return !!(d && d.id === 'gervasio' && d.attack === 'R03' && __game.game.choice); })()"],
  ['columna-seguiremos', "__game.game.speeches.some(s => s.text === 'SEGUIREMOS INFORMANDO.')"],
];
const momentosHechos = new Set();
async function momentos() {
  const pend = MOMENTOS.filter(([n]) => !momentosHechos.has(n));
  if (!pend.length) return;
  const hit = await G((conds) => conds.findIndex(c => { try { return !!new Function('return ' + c)(); } catch (e) { return false; } }), pend.map(m => m[1]));
  if (hit < 0) return;
  const [name] = pend[hit];
  momentosHechos.add(name);
  await page.mouse.move(2, 2); await wait(250);
  await page.screenshot({ path: path.join(here, 'shots', `e6-raton-${name}.png`) });
}
/** Deja correr el juego: pasa cada globo con un clic real; vuelve cuando hay opciones / selector o está libre. */
async function settle(timeout = 240000) {   // el paso 44 (empujón, epílogo y créditos) pasa del minuto y medio sin modo rápido
  const t0 = Date.now(); let stuckSince = 0, lastLog = -1;
  while (Date.now() - t0 < timeout) {
    await momentos();
    const s = await G(() => { const g = __game.game, D = g.detalle; return { mode: g.mode, busy: g.busy > 0 || !!g.acting, choice: !!g.choice, pick: !!g.itemPick, speaking: g.speeches.filter(x => x.blocking).length, walking: Object.values(g.actors).some(a => a.path.length), fades: g.fades.length, timers: g.timers.length, log: g.log.length, menu: !!g.menu, card: !!g.card,
      detalle: D ? { x: D.x, y: D.y, w: D.w, h: D.h, titulo: D.titulo, cerrarX: D.cerrarX, cuenta: !!D.cuenta, hold: !!D.skip, t: g.time - D.t0, bloq: !!(D.bloqueo && !g.instant && g.time - D.t0 < D.bloqueo), id: D.t0 } : null }; });
    if (s.mode === 'ending') { await vclick(160, 100); await wait(150); continue; }
    if (s.card) { await wait(400); await vclick(160, 100); stuckSince = 0; continue; }     // la tarjeta FE DE ERRATAS (plan §9): un clic tras su tiempo mínimo
    if (s.mode !== 'play') return s;
    if (s.choice || s.pick) return s;
    if (!s.busy) { await wait(60); const s2 = await G(() => __game.game.busy || __game.game.acting || __game.game.choice); if (!s2) return s; continue; }
    const D = s.detalle;
    if (D && (D.cerrarX || D.cuenta)) {                  // un anuncio de Maripaz abierto
      if (D.t < 260) { await wait(120); continue; }      // se está abriendo
      if (D.cerrarX) {                                   // clic real en la «×» (el centro de sus N px)
        const c = Math.floor(D.cerrarX / 2);
        if (detalleVisto !== D.id) { detalleVisto = D.id; anuncios.x.push(D.cerrarX); }
        await wait(140); await vclick(D.x + D.w - D.cerrarX - 2 + c, D.y + 2 + c); stuckSince = 0; continue;
      }
      if (D.bloq) {                                      // cuenta atrás: un clic impaciente no lo cierra
        if (detalleVisto !== D.id) {
          detalleVisto = D.id; anuncios.cuentas.push(D.titulo);
          await vclick(D.x + D.w / 2, D.y + D.h / 2); await wait(200);
          const sigue = await G((id) => !!(__game.game.detalle && __game.game.detalle.t0 === id), D.id);
          if (sigue) anuncios.bloqueoRespetado++; else anuncios.bloqueoRoto++;
        }
        await wait(150); stuckSince = 0; continue;
      }
      if (D.hold) { await vclick(D.x + D.w - 16, D.y + D.h - 8); await wait(120); stuckSince = 0; continue; }   // «Saltar anuncio ›» / «Cerrar ›»
    }
    if (s.speaking) { await wait(140); await vclick(...SAFE); stuckSince = 0; continue; }
    if (s.walking || s.fades || s.timers || s.log !== lastLog) { lastLog = s.log; stuckSince = 0; await wait(80); continue; }
    if (!stuckSince) stuckSince = Date.now();
    if (Date.now() - stuckSince > 12000) fail('ENTRADA BLOQUEADA: el juego está ocupado sin hablar, andar ni esperar');
    await wait(80);
  }
  fail('settle: tiempo agotado');
}
/** Un punto de pantalla (virtual) donde un clic elige exactamente este objetivo; mueve la cámara andando si hace falta. */
async function pointFor(id) {
  for (let k = 0; k < 16; k++) {          // la Redacción mide 1270 px: hasta 4-5 tramos de pantalla andando
    // [guion3 t4] la cámara quieta antes de apuntar (al entrar en una sala ancha sigue desplazándose un momento: en los
    // órdenes --alt el clic caía donde ya no estaba la salida)
    for (let q = 0, c0 = null; q < 40; q++) { const c = await G(() => Math.round(__game.game.camX)); if (c === c0) break; c0 = c; await wait(120); }
    const r = await G((id) => {
      const g = __game.game, cam = Math.round(g.camX);
      const objs = __game.objects();
      const o = objs.find(o => o.id === id && o.visible !== false);
      if (!o) {
        const inv = g.state.inventory.indexOf(id);
        return inv >= 0 ? { inv } : { missing: true };
      }
      const cx = o.x + o.w / 2;
      if (cx - cam < 6 || cx - cam > 314) return { off: cx };
      let best = null, bd = Infinity;
      for (let y = Math.max(0, Math.floor(o.y)); y < Math.min(144, o.y + o.h); y++) for (let x = Math.max(cam, Math.floor(o.x)); x < Math.min(cam + 320, o.x + o.w); x++) {
        const t = g.pickAt(x - cam, y);
        if (t && t.id === id) { const d = Math.hypot(x - cx, y - (o.y + o.h * 0.5)); if (d < bd) { bd = d; best = [x - cam, y]; } }
      }
      return best ? { pt: best } : { covered: true };
    }, id);
    if (r.pt || r.inv != null) return r;
    if (r.missing) fail(`«${id}» no está en la sala ni en el inventario`);
    if (r.covered) fail(`«${id}» está en pantalla pero ningún píxel lo elige (tapado por otro hotspot)`);
    // fuera de pantalla: andar hacia él (clic real en el suelo, en el borde de la pantalla)
    const dest = await G((x) => { const g = __game.game, cam = Math.round(g.camX); const sx = Math.max(12, Math.min(308, x - cam)); const p = g.room.walk.nearest(sx + cam, 120); return [Math.round(p[0] - cam), Math.round(p[1])]; }, r.off);
    await vclick(dest[0], dest[1]);
    await settle();
    await wait(900);                     // la cámara alcanza al jugador
  }
  fail(`no consigo poner «${id}» en pantalla`);
}
async function clickInventory(item) {
  for (let k = 0; k < 10; k++) {
    const r = await G((item) => {
      const g = __game.game, L = { invX: 181, invY: 156, cellW: 34, cellH: 21, cols: 4, rows: 2 };
      const idx = g.state.inventory.indexOf(item); if (idx < 0) return { missing: true };
      const row = Math.floor(idx / L.cols);
      if (row < g.ui.invScroll) return { arrow: [169, 165] };
      if (row >= g.ui.invScroll + L.rows) return { arrow: [169, 188] };
      return { pt: [L.invX + (idx % L.cols) * L.cellW + 17, L.invY + (row - g.ui.invScroll) * L.cellH + 10] };
    }, item);
    if (r.missing) fail(`${item} no está en el inventario`);
    if (r.pt) { await vclick(...r.pt); return; }
    await vclick(...r.arrow);
  }
  fail(`no consigo ver ${item} en el inventario (flechas)`);
}
async function clickVerb(v) { const p = await G(v => { const i = __game.game.verbs.findIndex(x => x.id === v); return [[6, 57, 107][Math.floor(i / 3)] + 10, [157, 171, 185][i % 3] + 6]; }, v); await vclick(...p); }
async function clickTarget(id, button = 'left') {
  const r = await pointFor(id);
  if (r.inv != null) { await clickInventory(id); return; }
  await vclick(r.pt[0], r.pt[1], button);
}
async function verbOn(v, id) {
  await settle();
  await pointFor(id).catch(() => {});    // primero poner el objetivo en pantalla (andar con un clic cancela el verbo)
  await clickVerb(v); await clickTarget(id); await settle();
}
async function itemOn(v, item, id) {
  await settle();
  await pointFor(id).catch(() => {});    // primero poner el objetivo en pantalla (andar puede cancelar la selección)
  await clickVerb(v); await clickInventory(item);
  const sel = await G(() => __game.game.ui.item);
  if (sel !== item) fail(`al hacer clic en ${item} no queda seleccionado (ui.item = ${sel})`);
  await clickTarget(id);
  await settle();
}
/** Elegir una opción de diálogo por texto: desplaza el menú con sus flechas (clic real) si no cabe. */
async function chooseOption(want) {
  await settle();
  for (let k = 0; k < 30; k++) {
    const r = await G((want) => {
      const g = __game.game, ch = g.choice; if (!ch) return { none: true };
      const nrm = s => String(s).toLowerCase().replace(/[«»"“”'’]/g, '').replace(/\s+/g, ' ').trim();
      const i = typeof want === 'object' ? want.index : ch.options.findIndex(o => nrm(o).includes(nrm(want)));
      if (i < 0) return { notfound: ch.options };
      if (ch.disabled.has(i)) return { disabled: true };
      const lines = ch.layout; if (!lines) return { wait: true };
      if (ch.escape != null && g.realTime - ch.t0 < 320) return { wait: true };   // el motor ignora el toque de los primeros 250 ms (doble toque)
      const li = lines.findIndex(l => l.opt === i);
      const sc = ch.scroll || 0;
      if (li < sc) return { arrow: [310, 152], lines: lines.length };
      if (li >= sc + 5) return { arrow: [310, 186], lines: lines.length };
      return { pt: [24, 145 + (li - sc) * 10 + 6], lines: lines.length, scrolled: sc > 0 };
    }, want);
    if (r.none) fail(`no hay opciones en pantalla para «${want}»`);
    if (r.notfound) fail(`no existe la opción «${want}»: ${JSON.stringify(r.notfound)}`);
    if (r.disabled) fail(`la opción «${want}» está deshabilitada`);
    if (r.wait) { await wait(60); continue; }
    maxOptLines = Math.max(maxOptLines, r.lines);
    if (r.pt) { if (r.scrolled) scrolledMenus++; await vclick(...r.pt); await settle(); return; }
    await vclick(...r.arrow);
  }
  fail(`no consigo llegar a la opción «${want}» con las flechas`);
}
async function closeDialogMouse() {
  for (let k = 0; k < 6; k++) {
    await settle();
    const opts = await G(() => __game.currentDialogOptions());
    if (!opts) return;
    const f = FAREWELLS.map(f => opts.find(o => norm(o).startsWith(f))).find(Boolean);
    if (!f) fail('no encuentro una despedida: ' + JSON.stringify(opts));
    await chooseOption(f);
  }
}
async function travelMouse(to) {
  for (let hop = 0; hop < 8; hop++) {
    const next = await G((to) => {
      const g = __game.game, rooms = g.content.rooms, from = g.state.room;
      if (from === to) return null;
      const lifts = Object.entries(rooms).map(([rid, r]) => [rid, (r.objects || []).find(o => o.ascensor)]).filter(([, o]) => o);
      const edges = (r0) => { const out = []; for (const o of rooms[r0].objects || []) { if (o.exit) out.push([o.exit.room, o.id, null]); if (o.ascensor) for (const [rid, lo] of lifts) if (rid !== r0) out.push([rid, o.id, lo.ascensor.label]); } return out; };
      const prev = { [from]: null }, q = [from];
      while (q.length) { const r0 = q.shift(); for (const [d, id, label] of edges(r0)) if (!(d in prev)) { prev[d] = [r0, id, label]; q.push(d); } }
      let r1 = to; while (prev[r1] && prev[r1][0] !== from) r1 = prev[r1][0];
      return prev[r1] ? { id: prev[r1][1], label: prev[r1][2] } : 'NO';
    }, to);
    if (next === null) return;
    if (next === 'NO') fail(`sin camino a ${to}`);
    const before = (await state()).room;
    await settle();
    await clickTarget(next.id);          // sin verbo: «Ir a»
    await settle();
    if (next.label) { await chooseOption(next.label); await atajoLlegada(before); }   // el ascensor: botonera con clic real (y el submenú de E5)
    if ((await state()).room === before) fail(`la salida ${next.id} de ${before} no me ha llevado a ninguna parte`);
  }
}
/** ENMIENDA E5 §2.7: tras elegir planta, si sale el submenú de atajos, clic en la opción 0 (la sala de llegada). */
async function atajoLlegada(from) {
  await settle();
  const o = await G((from) => (__game.game.state.room === from && __game.game.choice ? __game.game.choice.options[0] : null), from);
  if (o) { submenus++; await chooseOption(o); }
}
let submenus = 0;
const shotE5 = (name) => page.screenshot({ path: path.join(here, 'shots', `e5-raton-${name}.png`) });
async function hastaQue(fn, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn)) return true; await wait(100); } return false; }
async function duelMouse(seq) {
  const pairs = await G(() => Object.fromEntries(__game.game.content.duels.pairs.map(p => [p.id, p.reply])));
  let i = 0;
  for (let guard = 0; guard < 60; guard++) {
    const s = await settle();
    const st = await state();
    if (!st.duel) { if (i < seq.length) fail(`el duelo acabó tras ${i} jugadas`); return; }
    if (st.pickItem) { await clickInventory(seq[i - 1].objeto); continue; }
    if (!st.dialog) { void s; continue; }
    const want = seq[i];
    // E7 `aTiempo` (D3): Gervasio escribe a trozos; contestar antes de que acabe le corta. Se espera a que termine.
    if (st.duel.phase === 'reply' && st.duel.escribiendo) {
      if (!(await hastaQue(() => { const d = __game.state().duel; return !d || !d.escribiendo; }, 20000))) fail('el rival no acaba de escribir');
      continue;
    }
    if (st.duel.phase === 'reply') {
      // E6 §6.7: 'R09:larga' elige la réplica larga (no cabe: se repite el ataque, sin fallo); 'R09', la corta si la hay
      const [wid, modo] = want.split(':');
      if (st.duel.attack !== wid) fail(`el rival ataca con ${st.duel.attack}; tocaba ${wid}`);
      const OP = st.duel.optionPairs || [];
      const k = OP.indexOf(modo === 'larga' ? 'larga' : wid);
      if (k >= 0) await chooseOption({ index: k }); else await chooseOption(pairs[wid]);
      i++;
    } else if (st.duel.phase === 'finisher') { await chooseOption('[Usar objeto]'); i++; }
  }
  fail('el duelo no termina');
}
async function runMouse(a) {
  const [k, x, y] = a;
  if (k === 'ir') return travelMouse(x);
  if (k === 'verbo') return verbOn(x, y);
  if (k === 'usar' || k === 'dar') return itemOn(k, x, y);
  if (k === 'opcion') return chooseOption(x);
  if (k === 'cerrar') return closeDialogMouse();
  if (k === 'duelo') return duelMouse(x);
  fail('acción desconocida ' + JSON.stringify(a));
}

// ================================================================== guion
try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game);
  await wait(400);

  if (!args.solo || args.solo === 'raton') {
    console.log('Partida con ratón real: los 42 pasos (con --alt2, 46: también los opcionales), sin modo rápido, hasta los créditos\n');
    // título: clic real en «Nueva partida»
    const it = await G(() => { const it = __game.game.titleLayout[0]; return [it.x + 8, it.y + 5]; });
    await vclick(...it);
    await settle(120000);
    await R.check(STEPS[0].esp);
    ok(true, ' 1 intro vista pasando los globos con clics');
    // clic derecho = verbo por defecto (Hablar con Celestino) y salir del diálogo
    await clickTarget('celestino', 'right');
    await settle();
    ok(!!(await state()).dialog, 'clic derecho en Celestino abre su diálogo (verbo por defecto: Hablar)');
    await closeDialogMouse();
    // geografía del vestíbulo: con el torno cerrado, el ascensor y la escalera están al otro lado (clics reales)
    const inner = async () => G(() => { const g = __game.game, p = g.player, b = g.room.walk.boxes.find(b => b.id === 'interior'); const P = b.poly; let ins = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p.y) !== (P[j][1] > p.y) && p.x < (P[j][0] - P[i][0]) * (p.y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; return ins; });
    await vclick(290, 128); await settle(); await wait(2500);
    ok(!(await inner()), 'clic real en la moqueta de detrás de los tornos: Bruno se queda del lado de la calle');
    await clickTarget('ascensor_vestibulo'); await settle();
    ok(!(await inner()) && !(await G(() => __game.currentDialogOptions())) && (await state()).room === 'vestibulo', 'clic real en el ascensor antes de abrir el torno: no llega, no hay botonera');
    await clickTarget('vestibulo_a_redaccion'); await settle();
    ok(!(await inner()) && (await state()).room === 'vestibulo', 'clic real en la escalera de la Redacción antes de abrir el torno: no llega');
    // [guion3 t4] --alt / --alt2: la misma partida con el ratón en los órdenes alternativos de walk-data (las
    // comprobaciones atadas a un momento del orden canónico —el pop-up de Maripaz ×3, el Vending sin pisar— solo en él)
    const ORDEN = args.alt2 ? ALT2 : args.alt ? ALT : STEPS.map(s => s.n);
    const canon = !args.alt && !args.alt2;
    for (const s of ORDEN.map(paso).filter(s => s.n >= 2 && (!args.hasta || s.n <= Number(args.hasta)))) {
      if (s.n === 29 && canon) {         // E2 §4.2.1: el pop-up de la X menguante, tres veces antes de la D1 (sin modo rápido)
        await travelMouse('sala_amazonas');   // [simplificación] el 29 llega desde la Redacción (la reunión, opcional, ya no va antes)
        for (let k = 1; k <= 3; k++) { await verbOn('hablar', 'maripaz_remitido'); await closeDialogMouse(); }
        const pn = await G(() => __game.getFlag('maripaz_popup_n'));
        ok(pn === 3 && anuncios.x.join() === '3,1' && anuncios.cuentas.length === 1 && anuncios.bloqueoRespetado === 1,
          `pop-up de Maripaz ×3 con el ratón: clic en la «×» de 3 px y de 1 px; la 3.ª, sin «×»: un clic durante «Podrá cerrar en 3» no la cierra, y al acabar sí (popup_n=${pn}, X=${anuncios.x}, cuentas=${anuncios.cuentas.length}, bloqueo ${anuncios.bloqueoRespetado}/${anuncios.bloqueoRoto})`);
      }
      // [P12] el paso 42 es ahora la silla del armario 27 (el rotulador llega con el D1): antes, captura a tamaño de juego
      // (¿se distingue la silla plegable en el nido de Brais?)
      const acc = s.n === 36 ? s.acc.map(a => (a[0] === 'duelo' ? ['duelo', ['R06', 'R02', 'R09:larga', 'R09', { objeto: 'manual_fax' }]] : a))
          : s.acc;
      for (const a of acc) {
        if (s.n === 42 && a[0] === 'verbo') {
          await settle(); await pointFor('silla_armario'); await page.mouse.move(2, 2); await wait(300);
          await page.screenshot({ path: path.join(here, 'shots', 'guion3-t3-raton-silla-armario.png') });
        }
        if (s.n === 28 && a[0] === 'verbo' && canon) {    // E6 §2.3: sin pisar el Vending en todo el Acto II tras el 14
          ok(!(await G(() => __game.log.some(l => String(l.text).includes('E-53')))), '28 la pregunta llega por la tele: el Vending no se ha pisado (sin E-53)');
        }
        if (s.n === 21 && a[0] === 'opcion') {           // E5 §2.2: el regletero, con las cinco etiquetas a la vista
          await settle(); await page.mouse.move(5, 5); await wait(150); await shotE5('regletero');
          const op = await G(() => (__game.game.choice ? __game.game.choice.options : []));
          ok(op.length === 6 && /NÓMINAS/.test(op[0]) && /pósit/.test(op[2]) && /NO TOCAR NUNCA/.test(op[4]), `21 regletero: menú de cinco regletas y «Mejor no.» (${op.join(' | ')})`);
        }
        await runMouse(a);
        if (s.n === 20 && a[0] === 'verbo') {             // E5 §2.2: la ventana a oscuras (12 s jugables)
          const osc = await hastaQue(() => !!__game.getFlag('pecera_oscuras'), 30000);
          await wait(1500); await shotE5('apagon');
          ok(osc && await G(() => !!__game.game.apagon), '20 apagón jugable: a oscuras, con los focos de Yoli y de la linterna de Anselmo');
          await clickVerb('hablar'); await clickTarget('yoli_tendencias'); await settle();
          ok(await G(() => __game.log.some(l => String(l.text).includes('Estoy contando.'))), '20 a oscuras, clic en Hablar + Yoli: «¡Chsss! Estoy contando…»');
          ok(await hastaQue(() => !__game.getFlag('pecera_oscuras') && !__game.game.apagon && !__game.game.busy, 40000), '20 la ventana se cierra sola (Anselmo vuelve a enchufar)');
          await settle();
          ok(await G(() => __game.log.some(l => String(l.text).includes('Que te la apague Eutimio.'))), '20 cierre del apagón: «Ese cable baja a Sistemas. Que te la apague Eutimio.»');
        }
        if (s.n === 28 && a[0] === 'opcion' && /siguientes pasos/.test(a[1])) {   // E5 §2.1 + E6 §2.2; [guion3 t2] el atasco se resuelve solo
          const at = await hastaQue(() => !!__game.getFlag('reunion_terminada') && !__game.game.busy, 90000);
          await wait(600); await page.mouse.move(5, 5); await wait(150); await page.screenshot({ path: path.join(here, 'shots', 'e6-raton-atasco.png') });
          ok(at && !(await G(() => !!__game.getFlag('sala_amazonas_atasco'))), '28 la tele: «Buenas noches, Gertrudis» → la pregunta en directo → estampida → el atasco se resuelve solo, con el control devuelto');
          ok(await G(() => __game.log.some(l => l.who === 'bruno' && l.text === '¿Necesitan ayuda?')), '28 atasco anunciado: Bruno «¿Necesitan ayuda?» (y nadie contesta)');
          ok(await G(() => __game.log.some(l => l.text === '¡Ese medio cruasán es mío! ¡Lo he cobrado dos veces!')), '28 atasco: sin clics; el anuncio de Maripaz los desencaja (y vuelve Jacinto por su cruasán)');
        }
      }
      await settle();
      await R.check(s.esp);
      if (s.n === 45) { await page.mouse.move(5, 5); await wait(300); await page.screenshot({ path: path.join(here, 'shots', 'e6-raton-kanban.png') }); }
      if (s.n === 36) {
        const d = await G(() => __game.state().lastDuel);
        ok(d && d.result === 'won' && d.misses === 0 && d.hits === 3, `36 D2 con el ratón: R06, R02, la R09 larga («NO CABE…», sin fallo) y la corta → ganado 3/3 sin fallos (${JSON.stringify(d)})`);
        ok(await G(() => __game.log.some(l => /NO CABE\. REPITA/.test(l.text)) && __game.log.some(l => l.who === 'bruno' && l.text === 'Lo saqué yo. No cabía.')), '36 D2: «NO CABE. REPITA EN TREINTA Y OCHO.» y «Lo saqué yo. No cabía.» ([P9]) en el registro');
      }
      if (s.n === 46) ok(await G(() => __game.log.some(l => l.text === 'El acta se necesitaba para... para... para ayer.')), '46 D3: el segundo ataque, la frase a trozos hasta «para ayer.» ([P9])');
      if (s.n === 48) {                                   // E5 §2.6: la señal tras el clímax (10 s de tiempo quieto)
        const meg = await hastaQue(() => __game.log.some(l => String(l.text).includes('Balón suelto')), 30000);
        await wait(400); await shotE5('senal');
        ok(meg, '48 tras D4, sin tocar nada: la megafonía de Celestino («Balón suelto…»)');
      }
      ok(true, `${String(s.n).padStart(2)} [${s.sala}] ${s.txt}`);
      if (s.n === 7) {                   // torno abierto: ahora sí se llega al ascensor andando (clic real)
        await clickTarget('ascensor_vestibulo'); await settle();
        ok(await inner() && !!(await G(() => __game.currentDialogOptions())), 'torno abierto: clic real en el ascensor → Bruno cruza el carril y se abre la botonera');
        await chooseOption('Nada, me quedo en esta planta.');
      }
      if (s.n === 12) {                  // [guion3 t4] seis opciones (Íñigo tras la súplica): la sexta, «Me voy.», con la flecha
        await verbOn('hablar', 'inigo_sinergia');
        await chooseOption('Me voy.');
        await settle();
      }
      if (s.n === 16) {                  // clic derecho sobre una salida = Ir a (y vuelta, con clics)
        await settle();
        const r0 = (await state()).room;
        await clickTarget('catacumba_a_pecera', 'right'); await settle();
        ok((await state()).room === 'pecera' && r0 === 'catacumba', 'clic derecho en una salida = «Ir a» (Redacción de papel → Redacción)');
        await travelMouse('catacumba');
      }
      if (args.lento) await page.screenshot({ path: path.join(here, 'shots', `raton-${String(s.n).padStart(2, '0')}.png`) });
    }
    if (!args.hasta) {   // (con --hasta la partida no llega a Comercial ni al final)
    if (canon) ok(anuncios.bloqueoRoto === 0 && anuncios.cuentas.includes('ANUNCIO'), `anuncio de entrada en Marketing y Comercial (5 s) visto sin modo rápido: el clic no lo salta antes de tiempo (cuentas: ${anuncios.cuentas.join(', ')})`);
    ok(submenus > 0, `submenú de atajos del ascensor resuelto con clic en la sala de llegada (${submenus} veces)`);
    ok(maxOptLines > 5 && scrolledMenus > 0, `menús más largos que el panel se desplazan con sus flechas (máx. ${maxOptLines} líneas; ${scrolledMenus} elecciones tras desplazar)`);
    const fin = await G(() => { const L = __game.log; return { t: L.some(l => l.who === 'tarjeta'), a: L.some(l => String(l.text).includes('Abrígate tú.')), p: L.some(l => String(l.text).includes('¡Me ha contestado el periódico!')), st: __game.state() }; });
    ok(fin.t && fin.a && fin.p && (fin.st.mode === 'title' || !!fin.st.finished), '«Abrígate tú.» → «¡Me ha contestado el periódico!» → tarjeta FE DE ERRATAS (con un clic) → créditos → título');
    ok(true, 'partida COMPLETA con el ratón: Actos I-III, los cuatro duelos, el clímax, el epílogo y los créditos');
    }
  }

  if (!args.solo || args.solo === 'conexiones') {
    // CONEXIONES: cada salida de cada sala (y cada parada del ascensor) con un clic real; se llega a la sala que dice la
    // salida, en su entrada (la que se llama como la sala de origen), y esa entrada está junto a la salida de vuelta
    console.log('\nConexiones (clic real en cada salida, Acto III con Brais libre)\n');
    await page.goto(base);
    await page.waitForFunction(() => !!window.__game);
    await G(() => __game.skipText(true));
    await R.startDismisser();
    await G(() => __game.newGame());
    for (const s of STEPS.filter(s => s.n > 1 && s.n <= 45)) { for (const a of s.acc) await R.run(a); await G(() => __game.waitIdle()); await R.check(s.esp); }   // 44: Brais libre
    // [simplificación] el 44 acaba en Sistemas (antes, el 45 en la Redacción): se pasa por la Redacción para que salga su
    // escena de entrada del Acto III (el ganador de Discover) antes de medir dónde aparece Bruno al llegar
    await R.travel('pecera'); await G(() => __game.waitIdle());
    await G(() => { clearInterval(window.__dismisser); window.__dismisser = null; });
    const exits = await G(() => { const out = []; for (const [rid, r] of Object.entries(__game.game.content.rooms)) for (const o of r.objects || []) { if (o.exit) out.push({ room: rid, id: o.id, to: o.exit.room, entry: o.exit.entry || rid }); if (o.ascensor) out.push({ room: rid, id: o.id, lift: true }); } return out; });
    const lifts = exits.filter(e => e.lift);
    const malC = [];
    for (const e of exits) {
      const dests = e.lift ? lifts.filter(l => l.room !== e.room).map(l => ({ to: l.room, entry: 'ascensor' })) : [{ to: e.to, entry: e.entry }];
      for (const d of dests) {
        await G(() => __game.skipText(true));
        try { await R.travel(e.room); }
        catch (err) {   // la lógica no deja entrar ahora (la Sala, con la reunión en curso): se entra directamente
          await G(async (room) => { const g = __game.game; await g.runScript(async () => { await g.enterRoom(room, Object.keys(g.content.rooms[room].entries || {})[0]); }, { label: 'conexiones' }); }, e.room);
        }
        await G(() => __game.waitIdle()); await G(() => __game.skipText(false));
        await settle();
        await clickTarget(e.id);
        await settle();
        if (e.lift) { const label = await G((to) => (__game.game.content.rooms[to].objects.find(o => o.ascensor) || {}).ascensor.label, d.to); await chooseOption(label); await atajoLlegada(e.room); }
        await settle();
        const r = await G(({ d, from }) => {
          const g = __game.game, p = g.player, def = g.room.def;
          const en = (def.entries || {})[d.entry]; const ep = Array.isArray(en) ? en : en ? [en.x, en.y] : null;
          // la salida de vuelta: la que lleva a la sala de origen (o el ascensor)
          // (si hay varias —el torno y la escalera del vestíbulo—, la más cercana)
          const cands = (def.objects || []).filter(o => (d.entry === 'ascensor' ? o.ascensor : o.exit && o.exit.room === from)).map(o => { const ap = g.approachPoint(g.objectTarget(o)); return { o, ap, d: Math.hypot(ap.x - p.x, ap.y - p.y) }; }).sort((a, b) => a.d - b.d);
          const back = cands.length ? cands[0].o : null; const ap = cands.length ? cands[0].ap : null;
          return { room: g.state.room, at: [Math.round(p.x), Math.round(p.y)], ep, back: back && back.id, ap: ap && [Math.round(ap.x), Math.round(ap.y)], inside: g.room.walk.inside(p.x, p.y) };
        }, { d, from: e.room });
        const tag = `${e.room} —${e.id}${e.lift ? ' → ' + d.to : ''}→ ${r.room}`;
        if (r.room === e.room && !e.lift) { console.log(`    ${tag}: cerrada ahora por la lógica (se comprueba en la partida)`); continue; }
        const errs = [];
        if (r.room !== d.to) errs.push(`llega a ${r.room}, la salida dice ${d.to}`);
        if (!r.ep) errs.push(`${d.to} no tiene la entrada '${d.entry}'`);
        else if (Math.hypot(r.at[0] - r.ep[0], r.at[1] - r.ep[1]) > 12) errs.push(`aparece en ${r.at} y la entrada '${d.entry}' es ${r.ep}`);
        if (!r.inside) errs.push(`aparece fuera del suelo (${r.at})`);
        if (!r.back) errs.push(`${d.to} no tiene salida de vuelta a ${e.room}`);
        else if (r.ap && Math.hypot(r.at[0] - r.ap[0], r.at[1] - r.ap[1]) > 40) errs.push(`aparece a ${Math.round(Math.hypot(r.at[0] - r.ap[0], r.at[1] - r.ap[1]))} px de la salida de vuelta «${r.back}» (${r.ap})`);
        if (errs.length) malC.push(`${tag}: ${errs.join('; ')}`);
        else console.log(`    ${tag} en ${r.at} (vuelta «${r.back}» en ${r.ap})`);
      }
    }
    ok(!malC.length, `conexiones: ${exits.filter(e => !e.lift).length} salidas y ${lifts.length}×${lifts.length - 1} viajes en ascensor con clic real${malC.length ? '\n      ' + malC.join('\n      ') : ''}`);
  }

  if (!args.solo || args.solo === 'geometria') {
    console.log('\nAuditoría de geometría (todas las salas, en cada acto)\n');
    await page.goto(base);
    await page.waitForFunction(() => !!window.__game);
    await G(() => __game.skipText(true));
    await R.startDismisser();
    await G(() => __game.newGame());
    const cps = [[8, 'ACTO I (tras 7.2)'], [16, 'ACTO II (inicio)'], [29, 'ACTO II (tras D1)'], [39, 'ACTO III (inicio)'], [41, 'ACTO III (Brais encontrado)'], [45, 'ACTO III (Brais libre)']];
    let done = 1;
    for (const [n, tag] of cps) {
      for (const s of STEPS.filter(s => s.n > done && s.n <= n)) { for (const a of s.acc) await R.run(a); await G(() => __game.waitIdle()); await R.check(s.esp); }
      done = n;
      await auditAllRooms(tag);
    }
  }
} catch (e) {
  failures++;
  console.log('\n  ✗ ' + (e instanceof StepFail ? e.message : (e && e.stack || e)));
  try { const st = await state(); console.log(`    sala=${st.room} diálogo=${JSON.stringify(st.dialog)} frase=${st.sentence}`); } catch (_) { /* ignore */ }
  try { await page.screenshot({ path: path.join(here, 'shots', 'raton-fallo.png') }); console.log('    captura: tools/shots/raton-fallo.png'); } catch (_) { /* ignore */ }
}
if (consoleErrors.length) { failures++; console.log('\nErrores de consola:\n  ' + consoleErrors.join('\n  ')); }
console.log(failures ? `\nPLAY-MOUSE: ${failures} FALLOS (${checks} comprobaciones)` : `\nPLAY-MOUSE: OK (${checks} comprobaciones)`);
await browser.close();
server.close();
process.exit(failures ? 1 : 0);
