#!/usr/bin/env node
// PRUEBA DEL TÍTULO: «Becario al borde de un ataque de cierre» (el nombre nuevo) y su pantalla de inicio, el cartel de cine
// con fondo rojo (content/titulo.js). Comprueba, con ratón y con dedo reales:
//   · sin parámetros (y con un ?titulo= viejo) se ve el cartel: `title.draw` es `drawTitulo`, el fondo es rojo y la banda
//     del menú es negra; el fichero de las variantes ya no existe;
//   · el menú: tres entradas sin partida, cuatro con «Continuar»; la banda empieza por encima de la primera y la última
//     acaba antes del pie; «Nueva partida», «Continuar» y «Cargar partida» (y su ranura) funcionan con clic y con toque;
//   · el nombre nuevo en `<title>`, `apple-mobile-web-app-title` (corto: «Ataque de cierre»), el manifest y la primera
//     línea de los créditos; ningún «FE DE ERRATAS» como nombre del juego en index.html ni en el manifest;
//   · la cartela final sigue diciendo «FE DE ERRATAS» con su texto literal, tras «Abrígate tú.» y «¡Me ha contestado el
//     periódico!» (la cadena final, intocable), y los créditos van después;
//   · una partida guardada antigua (clave `fe_de_erratas:slot:2`, sin versión, con flags retirados) y los ajustes
//     (`fe_de_erratas:settings`) cargan: las claves de localStorage no cambian.
// Capturas (3×): tools/shots/titulo-final.png, titulo-final-continuar.png, titulo-final-movil.png, creditos-nombre-nuevo.png.
//   node tools/test-titulo.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const shots = path.join(here, 'shots'); fs.mkdirSync(shots, { recursive: true });
const server = createServer(root);
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
let failures = 0, checks = 0;
const ok = (c, m) => { checks++; if (c) console.log('  ✓ ' + m); else { failures++; console.log('  ✗ ' + m); } };
const step = (m) => console.log('\n· ' + m);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const errs = [];

const NOMBRE = 'Becario al borde de un ataque de cierre', CORTO = 'Ataque de cierre';
const TARJETA = ['En la edición de ayer, donde decía', '«inteligencia artificial»', 'debía decir «Brais».', '',
  'Donde decía «Por Bruno Pellejo»', 'debía decir «Por Bruno Pellejo».', '', 'Lamentamos el acierto.'];
const ROJOS = ['#d84a30', '#b83a24'], BANDA = '#140c0a', CREMA = '#fff4d8';

async function abrir(ctxOpts, q = '') {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(base + q);
  await page.waitForFunction(() => window.__game && __game.state().mode === 'title');
  const G = (fn, a) => page.evaluate(fn, a);
  const tactil = !!ctxOpts.hasTouch;
  const until = async (fn, arg, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn, arg)) return true; await sleep(40); } return false; };
  /** Clic o toque real en una entrada del menú del título (o de la lista de ranuras) por su texto. */
  const pulsa = async (re, lista = 'titleLayout') => {
    const p = await G(([src, l]) => { const it = (__game.game[l] || []).find(i => new RegExp(src).test(i.label)); return it && __game.virtualToClient(it.x + Math.min(10, it.w / 2), it.y + 6); }, [re.source, lista]);
    if (!p) return false;
    if (tactil) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);
    return true;
  };
  /** Color del píxel virtual (x, y) del lienzo, en #rrggbb. */
  const pixel = (x, y) => G(([x, y]) => {
    const c = document.getElementById('screen'), k = c.width / 320;
    const d = c.getContext('2d').getImageData(Math.floor((x + 0.5) * k), Math.floor((y + 0.5) * k), 1, 1).data;
    return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
  }, [x, y]);
  const etiquetas = () => G(() => __game.game.titleLayout.map(i => ({ label: i.label, y: i.y, on: i.enabled !== false })));
  const recargar = async () => { await page.reload(); await page.waitForFunction(() => window.__game && __game.state().mode === 'title'); await sleep(250); };
  const jugando = () => until(() => __game.state().mode === 'play');
  return { ctx, page, G, until, pulsa, pixel, etiquetas, recargar, jugando };
}
/** La banda negra del cartel: empieza 6 px por encima del texto de la primera entrada; la última acaba antes del pie. */
async function bandaBien(T, nombre) {
  const lay = await T.etiquetas();
  const top = lay[0].y - 3;
  const c = [await T.pixel(4, top), await T.pixel(4, top + 1), await T.pixel(4, top + 8), await T.pixel(4, 198)];
  ok(c[0] === CREMA && c[2] === BANDA && c[3] === BANDA, `${nombre}: la banda negra empieza en y ${top} (filete crema) y llega abajo (${c.join(' ')})`);
  ok(lay.every((it, i) => !i || it.y >= lay[i - 1].y + 12) && lay[lay.length - 1].y + 12 <= 190, `${nombre}: ${lay.length} entradas sin solaparse; la última acaba antes del pie`);
  ok(ROJOS.includes(await T.pixel(4, top - 4)), `${nombre}: encima de la banda, el cartel rojo`);
}

try {
  // ====================================================================== nombre: index.html y manifest (fichero)
  step('El nombre nuevo en index.html y en el manifest');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  ok(!/fe de erratas/i.test(html) && !/fe de erratas/i.test(JSON.stringify(man)), 'ni index.html ni el manifest dicen «FE DE ERRATAS»');
  ok(man.name === NOMBRE && man.short_name === CORTO, `manifest: «${man.name}» / corto «${man.short_name}»`);
  ok(!fs.existsSync(path.join(root, 'content', 'titulo-variantes.js')), 'fuera content/titulo-variantes.js (las variantes descartadas)');

  // ====================================================================== escritorio, con ratón
  step('Escritorio (960 × 600, ratón): el cartel rojo, por defecto');
  const D = await abrir({ viewport: { width: 960, height: 600 } });
  ok(await D.G(() => document.title) === NOMBRE, `<title>: «${await D.G(() => document.title)}»`);
  ok(await D.G(() => document.querySelector('meta[name=apple-mobile-web-app-title]').content) === CORTO, `apple-mobile-web-app-title: «${CORTO}»`);
  ok(await D.G(async (u) => (await import(u)).drawTitulo === __game.game.G.title.draw, base + 'content/titulo.js'), 'title.draw es el cartel (content/titulo.js drawTitulo)');
  ok(await D.G(() => __game.game.saveKey) === 'fe_de_erratas', 'las claves de localStorage siguen con el prefijo «fe_de_erratas»');
  ok(ROJOS.includes(await D.pixel(2, 100)) && ROJOS.includes(await D.pixel(150, 2)), 'el fondo es el rojo del cartel');
  const lay3 = await D.etiquetas();
  ok(lay3.map(i => i.label).join('|') === 'Nueva partida|Cargar partida|Pantalla completa' && !lay3[1].on, `sin partida: tres entradas (${lay3.map(i => i.label + (i.on ? '' : ' [gris]')).join(', ')})`);
  await bandaBien(D, 'tres entradas');
  const reloj = new Set();
  for (let k = 0; k < 8 && reloj.size < 2; k++) { reloj.add(await D.G(() => { const c = document.getElementById('screen'), s = c.width / 320; return Array.from(c.getContext('2d').getImageData(Math.floor(84 * s), Math.floor(76 * s), Math.floor(16 * s), Math.floor(18 * s)).data).reduce((h, v, i) => (h * 31 + v * (i % 7 + 1)) >>> 0, 7); })); await sleep(260); }
  ok(reloj.size === 2, 'el reloj de las 20:59 parpadea (los dos puntos)');
  await D.page.mouse.move(959, 599); await sleep(200);
  await D.page.screenshot({ path: path.join(shots, 'titulo-final.png') }); console.log('  📷 titulo-final.png');

  // ?titulo= ya no hace nada: siempre el cartel
  await D.page.goto(base + '?titulo=redaccion'); await D.page.waitForFunction(() => window.__game && __game.state().mode === 'title'); await sleep(200);
  ok(ROJOS.includes(await D.pixel(2, 100)), '?titulo=redaccion (el mecanismo retirado): el mismo cartel rojo');
  await D.page.goto(base); await D.page.waitForFunction(() => window.__game && __game.state().mode === 'title'); await sleep(200);

  step('«Nueva partida» con el ratón; guardar; «Continuar» y «Cargar partida» con el ratón');
  ok(await D.pulsa(/^Nueva partida$/) && await D.jugando(), '«Nueva partida» (clic): empieza la partida');
  await D.G(() => { __game.skipText(true); __game.skipCutscene(); return __game.waitIdle(); });
  ok(await D.G(() => __game.save(1) && __game.save('auto')), 'guardada en la ranura 1 y en el autoguardado');
  const sala = await D.G(() => __game.state().room);
  await D.recargar();
  const lay4 = await D.etiquetas();
  ok(lay4.map(i => i.label).join('|') === 'Nueva partida|Continuar|Cargar partida|Pantalla completa' && lay4.every(i => i.on), `con partida: cuatro entradas (${lay4.map(i => i.label).join(', ')})`);
  await bandaBien(D, 'cuatro entradas');
  await D.page.mouse.move(959, 599); await sleep(200);
  await D.page.screenshot({ path: path.join(shots, 'titulo-final-continuar.png') }); console.log('  📷 titulo-final-continuar.png');
  ok(await D.pulsa(/^Continuar$/) && await D.jugando() && await D.G(() => __game.state().room) === sala, `«Continuar» (clic): vuelve a la partida (${sala})`);
  await D.recargar();
  ok(await D.pulsa(/^Cargar partida$/) && await D.until(() => __game.game.titleSub === 'load'), '«Cargar partida» (clic): la lista de ranuras');
  await sleep(150);
  ok(await D.pulsa(/^Ranura 1:/, 'slotLayout') && await D.jugando(), '«Ranura 1» (clic): carga la partida');

  // ====================================================================== una partida antigua (clave literal de siempre)
  step('Una partida antigua guardada con la clave de siempre carga');
  const vieja = await D.G(() => {
    const d = JSON.parse(localStorage.getItem('fe_de_erratas:slot:1'));
    delete d.v; d.roomName = 'Vestíbulo (partida antigua)';
    Object.assign(d.state.flags, { evaristo_lc: true, rumor_firma_n: 2, planta_oyo: true });   // flags retirados en E2
    localStorage.setItem('fe_de_erratas:slot:2', JSON.stringify(d));
    localStorage.setItem('fe_de_erratas:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('fe_de_erratas:settings') || '{}'), textSpeed: 1.6 }));
    localStorage.removeItem('fe_de_erratas:slot:auto');
    return d.state.room;
  });
  await D.recargar();
  ok(await D.G(() => __game.game.settings.textSpeed) === 1.6, 'los ajustes guardados (fe_de_erratas:settings) se leen');
  ok((await D.etiquetas()).map(i => i.label).join('|') === 'Nueva partida|Cargar partida|Pantalla completa', 'sin autoguardado: sin «Continuar»');
  ok(await D.pulsa(/^Cargar partida$/) && await D.until(() => __game.game.titleSub === 'load'), '«Cargar partida» (clic)');
  await sleep(150);
  ok(await D.G(() => __game.game.slotLayout.some(i => /^Ranura 2: Vestíbulo \(partida antigua\)/.test(i.label) && i.enabled !== false)), 'la ranura 2 (partida antigua) sale en la lista');
  ok(await D.pulsa(/^Ranura 2:/, 'slotLayout') && await D.jugando(), '«Ranura 2» (clic): carga la partida antigua');
  await D.G(() => __game.waitIdle());
  ok(await D.G(() => __game.state().room) === vieja && await D.G(() => ['evaristo_lc', 'rumor_firma_n', 'planta_oyo'].every(k => __game.getFlag(k) === undefined)),
    `en su sala (${vieja}), migrada (sin los flags retirados)`);
  await D.G(() => { localStorage.setItem('fe_de_erratas:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('fe_de_erratas:settings')), textSpeed: 1 })); __game.game.settings.textSpeed = 1; });

  // ====================================================================== créditos y la cartela final
  step('Los créditos dicen el nombre nuevo; la cartela final sigue diciendo FE DE ERRATAS');
  const src = fs.readFileSync(path.join(root, 'content', 'escenas', 'final.js'), 'utf8');
  ok(/api\.tarjeta\(\{ titulo: 'FE DE ERRATAS', lineas: FE_DE_ERRATAS, minMs: 6000 \}\)/.test(src), 'final.js: api.tarjeta({ titulo: \'FE DE ERRATAS\', lineas: FE_DE_ERRATAS, minMs: 6000 })');
  const F = await D.G(async (u) => { const m = await import(u); return { tarjeta: m.FE_DE_ERRATAS, cred: m.creditosFinales({}).map(c => (typeof c === 'string' ? { t: c } : { t: c.text, title: !!c.title })) }; }, base + 'content/escenas/final.js');
  ok(F.tarjeta.join('|') === TARJETA.join('|'), 'el texto de la cartela, literal');
  ok(F.cred[0].t === NOMBRE && F.cred[0].title && F.cred[1].t === 'Una aventura de cierre', `créditos: «${F.cred[0].t}» (título) · «${F.cred[1].t}»`);
  ok(!F.cred.some(c => /fe de erratas/i.test(c.t || '')), 'los créditos no nombran el juego viejo');
  // la cadena final de verdad (modo rápido): «Abrígate tú.» → «¡Me ha contestado el periódico!» → cartela → créditos → título
  await D.G(() => { __game.skipText(true); __game.clearLog(); });
  await D.G(() => { __game.scene('final'); });
  ok(await D.until(() => __game.state().mode === 'title' && !!__game.state().finished, null, 90000), 'la escena final llega a los créditos y vuelve al título');
  const L = await D.G(() => __game.log.map(l => `${l.who}|${l.text}`));
  const iA = L.findIndex(l => /Abrígate tú\.»?$/.test(l)), iP = L.findIndex(l => /¡Me ha contestado el periódico!$/.test(l)), iT = L.findIndex(l => l.startsWith('tarjeta|'));
  ok(iA >= 0 && iP > iA && iT > iP && L[iT] === 'tarjeta|' + ['FE DE ERRATAS', ...TARJETA].join(' / '), `la cadena: «Abrígate tú.» (${iA}) → «¡Me ha contestado el periódico!» (${iP}) → cartela FE DE ERRATAS literal (${iT})`);
  const tras = L.slice(iT + 1).filter(l => !/^(aviso|tarjeta|null|undefined)\|/.test(l));
  ok(tras.length === 0, `nada habla tras la cartela (solo los créditos)${tras.length ? ': ' + tras.slice(0, 2).join(' · ') : ''}`);
  // los créditos en pantalla, con la línea del nombre arriba
  await D.G(async ([u, s]) => {
    const { creditosFinales } = await import(u); const S = await import(s);
    __game.skipText(false);
    S.startEnding(__game.game, { credits: creditosFinales({}), music: null });
    const e = __game.game.ending; e.t = (200 - 46) / e.def.speed * 1000;
  }, [base + 'content/escenas/final.js', base + 'engine/screens.js']);
  await D.page.mouse.move(959, 599); await sleep(120);
  const cl = await D.G(() => __game.game.ending.lines.slice(0, 2).map(l => l.t));
  ok(cl[0] === NOMBRE && cl[1] === 'Una aventura de cierre', `en pantalla, el nombre en una sola línea: «${cl[0]}»`);
  await D.page.screenshot({ path: path.join(shots, 'creditos-nombre-nuevo.png') }); console.log('  📷 creditos-nombre-nuevo.png');
  await D.G(() => localStorage.clear());
  await D.ctx.close();

  // ====================================================================== móvil en horizontal, con el dedo
  step('iPhone en horizontal (dedo): el cartel, «Nueva partida», «Continuar» y «Cargar partida» con toques');
  const IP = devices['iPhone 13'];
  const vp = { width: IP.viewport.height, height: IP.viewport.width };
  const M = await abrir({ ...IP, viewport: vp, screen: vp });
  ok(ROJOS.includes(await M.pixel(2, 100)), 'el cartel rojo');
  ok(await M.G(() => document.getElementById('rotate-hint').hidden), 'en horizontal, sin el aviso de girar el móvil');
  const r = await M.G(() => { const b = document.getElementById('screen').getBoundingClientRect(); return { w: b.width, h: b.height, iw: innerWidth, ih: innerHeight }; });
  ok(r.h >= r.ih * 0.97 && r.w <= r.iw, `el lienzo llena el alto (${Math.round(r.w)}×${Math.round(r.h)} en ${r.iw}×${r.ih})`);
  await bandaBien(M, 'móvil, tres entradas');
  await M.page.screenshot({ path: path.join(shots, 'titulo-final-movil.png') }); console.log('  📷 titulo-final-movil.png');
  ok(await M.pulsa(/^Pantalla completa$/) && await M.until(() => !!__game.game.iosHelp), '«Pantalla completa» (toque): la ayuda para instalarla');
  ok(await M.G(() => true) && fs.readFileSync(path.join(root, 'engine', 'screens.js'), 'utf8').includes(`'3. Abre «${CORTO}» desde su icono'`), `la ayuda nombra el icono con el nombre corto («${CORTO}»)`);
  await sleep(400); const c0 = await M.G(() => __game.virtualToClient(160, 100)); await M.page.touchscreen.tap(c0.x, c0.y);
  ok(await M.until(() => !__game.game.iosHelp), 'la ayuda se cierra con un toque');
  await sleep(200);
  ok(await M.pulsa(/^Nueva partida$/) && await M.jugando(), '«Nueva partida» (toque): empieza la partida');
  await M.G(() => { __game.skipText(true); __game.skipCutscene(); return __game.waitIdle(); });
  ok(await M.G(() => __game.save(3) && __game.save('auto')), 'guardada en la ranura 3 y en el autoguardado');
  await M.recargar();
  ok((await M.etiquetas()).map(i => i.label).join('|') === 'Nueva partida|Continuar|Cargar partida|Pantalla completa', 'con partida: cuatro entradas');
  await bandaBien(M, 'móvil, cuatro entradas');
  ok(await M.pulsa(/^Continuar$/) && await M.jugando(), '«Continuar» (toque): vuelve a la partida');
  await M.recargar();
  ok(await M.pulsa(/^Cargar partida$/) && await M.until(() => __game.game.titleSub === 'load'), '«Cargar partida» (toque): la lista de ranuras');
  await sleep(150);
  ok(await M.pulsa(/^Ranura 3:/, 'slotLayout') && await M.jugando(), '«Ranura 3» (toque): carga la partida');
  await M.G(() => localStorage.clear());
  await M.ctx.close();
} catch (e) { failures++; console.log('EXCEPCIÓN', e); }
ok(errs.length === 0, 'sin errores de consola ' + errs.slice(0, 3).join(' | '));
console.log(`\n${checks - failures}/${checks} ${failures ? 'FALLAN ' + failures : 'TÍTULO: OK'}`);
await browser.close(); server.close();
process.exit(failures ? 1 : 0);
