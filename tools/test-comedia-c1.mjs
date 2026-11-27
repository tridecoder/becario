#!/usr/bin/env node
// [C1] COMEDIA: las 20 mejoras del script doctor (docs/informes/comedia/INFORME_SCRIPT_DOCTOR.md §7), jugadas sobre el
// recorrido canónico (tools/walk-data.mjs). Lo nuevo y lo que se mueve; lo cortado, que ya no sale:
//   · 16 la intro acaba en «Vale. Tengo hasta las nueve…» · 11 el «No.» de Teodoro contesta en el café de Aurora (si aún
//     no ha salido; si ya salió, no se repite) · 17 la reunión suena sola en la primera entrada del Acto II (y no se
//     repite al hablar con Gervasio; si ya le habló en el Acto I, no suena) · 8 el arranque del D1 · 5 el adhesivo sin
//     globo, y Yoli, Gervasio y Aurora lo siguen comentando · 6 «Tengo una exclusiva.» y la mide Herminia · 12 la foto de
//     julio y el móvil con Brais · 2 «Ciento doce.» · 3 el contador LED baja uno tras «Es lo mejor que me ha pasado en la
//     vida.» (capturas antes/después) · 4 «Estoy a un metro, Vacante.» / «Por eso.» · 9, 1, 10 los cortes del clímax y
//     el saludo de Brais · 18 el reloj del inserto: 20:59 → 21:00 en «Benita. Tira.» (capturas), los demás relojes en
//     las 20:59 y la cadena final igual · 7, 13, 14, 15, 19 los retoques del camino · partidas guardadas antes de los
//     cambios se cargan y se terminan.
//   node tools/test-comedia-c1.mjs [--sin-capturas]
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';
import { STEPS, paso } from './walk-data.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const shots = path.join(here, 'shots');
const capturas = !process.argv.includes('--sin-capturas');
fs.mkdirSync(shots, { recursive: true });
const server = createServer(root);
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
let failures = 0, checks = 0;
const ok = (c, m) => { checks++; if (c) console.log('  ✓ ' + m); else { failures++; console.log('  ✗ ' + m); } };
const T0 = Date.now();
const step = (t) => console.log(`\n[${Math.round((Date.now() - T0) / 1000)} s] ` + t);
const consoleErrors = [];

const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
const G = (fn, a) => page.evaluate(fn, a);
const R = createRunner(page);
const idle = () => G(() => __game.waitIdle());
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const flag = (k) => G(k => __game.getFlag(k), k);
const setFlag = (k, v = true) => G(([k, v]) => __game.setFlag(k, v), [k, v]);
const logHas = (t) => G(t => __game.log.some(l => String(l.text).includes(t)), t);
const logN = (t) => G(t => __game.log.filter(l => String(l.text) === t).length, t);
const logDe = (who, t) => G(([w, t]) => __game.log.some(l => l.who === w && String(l.text) === t), [who, t]);
const clearLog = () => G(() => __game.clearLog());
/** Las líneas `ts`, en este orden (texto exacto; cada una después de la anterior). */
const ordenLog = async (...ts) => { let p = -1; for (const t of ts) { const i = await G(([t, p]) => __game.log.findIndex((l, k) => k > p && String(l.text) === t), [t, p]); if (i < 0) return false; p = i; } return true; };
const until = async (fn, arg, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn, arg)) return true; await sleep(40); } return false; };
const shot = (n) => (capturas ? page.screenshot({ path: path.join(shots, `c1-${n}.png`) }) : null);
const guardar = (slot) => G(s => __game.save(s), slot);
const cargar = async (slot) => { await G(s => __game.load(s), slot); await idle(); };
const rapido = (on) => G(on => __game.skipText(on), on);
async function nueva() { await rapido(true); await G(() => __game.newGame()); await idle(); }
async function jugar(ns) {
  for (const n of ns) {
    const s = paso(n);
    for (const a of s.acc) await R.run(a);
    await idle();
    await R.check(s.esp);
  }
}
const idx = (n) => STEPS.findIndex(s => s.n === n);
const entre = (a, b) => STEPS.filter((s, i) => i >= idx(a) && i <= idx(b)).map(s => s.n);   // de a a b, ambos incluidos
async function terminar(desde) {
  try { await jugar(STEPS.filter((s, i) => i >= idx(desde)).map(s => s.n)); } catch (e) { console.log('    ' + (e instanceof StepFail ? e.message : e)); return false; }
  const f = await G(() => __game.state().finished);
  return !!(f && f.flags.juego_terminado);
}
/** Vigila en la página un valor (cada 15 ms) y apunta cada cambio con la última línea del registro. */
const vigilar = (nombre, expr) => G(([nombre, expr]) => {
  const leer = new Function('return ' + expr);
  window['__v_' + nombre] = [];
  clearInterval(window['__t_' + nombre]);
  window['__t_' + nombre] = setInterval(() => {
    const L = window['__v_' + nombre], v = leer(), l = __game.log[__game.log.length - 1];
    if (!L.length || L[L.length - 1].v !== v) L.push({ v, t: l ? String(l.text) : null });
  }, 15);
}, [nombre, expr]);
const vigilado = (nombre) => G(n => { clearInterval(window['__t_' + n]); return window['__v_' + n]; }, nombre);
/** Apunta cada vez que se ASIGNA `prop` en el objeto `expr` (con la última línea del registro en ese momento). */
const espiar = (nombre, expr, prop) => G(([nombre, expr, prop]) => {
  const o = new Function('return ' + expr)();
  const L = window['__v_' + nombre] = [];
  let v = o[prop];
  Object.defineProperty(o, prop, { configurable: true, get: () => v, set: (x) => { v = x; const l = __game.log[__game.log.length - 1]; L.push({ v: x && typeof x === 'object' ? x.name : x, t: l ? String(l.text) : null }); } });
}, [nombre, expr, prop]);
const espiado = (nombre, expr, prop) => G(([nombre, expr, prop]) => { const o = new Function('return ' + expr)(); const v = o[prop]; delete o[prop]; o[prop] = v; return window['__v_' + nombre]; }, [nombre, expr, prop]);

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();

  // ====================================================================== Acto I
  step('Acto I: la intro (16), el ordenador de Gervasio (15), el Titulator (13), mi ordenador (14), el hobby (7)');
  await nueva();
  await jugar(entre(2, 15));
  ok(await logHas('Vale. Tengo hasta las nueve para firmar en papel.') && !(await logHas('esperando en el quiosco')), '[C1] 16: la intro acaba en «Vale. Tengo hasta las nueve para firmar en papel.»');
  ok(await logHas('Entonces es un hobby.') && !(await logHas('no es una IA')), '[C1] 7: «Entonces es un hobby.»');
  ok(await ordenLog('Teodoro, por fax escaneado: "¿En qué acta consta?".', 'Sin respuesta.') && !(await logHas('No hay respuesta. Gervasio')), '[C1] 15: «Sin respuesta.»');
  ok(await logHas('Un titular pidiendo socorro. Con número de armario.') && !(await logHas('clickbait')), '[C1] 13: sin «Eso no es clickbait.»');
  ok(await logHas('Nunca la mandé. La apunto.') && !(await logHas('Estoy fuera hasta el 8 de enero')) && await flag('rep_11'), '[C1] 14: la R11 se aprende y la lectura acaba en «Nunca la mandé. La apunto.»');
  ok(!(await flag('catacumba_presentado')), 'antes del café, Bruno aún no le ha hablado a Teodoro');
  await guardar(7);                                       // Acto I, antes del café (para la variante 11 b / 17 b)

  step('[C1] 11: el café de Aurora: el «No.» de Teodoro contesta a «Aurora, quiero firmar en papel. Mañana.»');
  await clearLog();
  if (capturas) {
    await R.run(['ir', 'catacumba']); await idle();
    await rapido(false);
    const p = (async () => { await R.run(['dar', 'cafe', 'aurora_galerada']); })();
    if (await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && h.hoja.impresas >= 1; }, null, 60000)) { await sleep(500); await shot('cafe-no'); }
    await rapido(true); await p; await idle(); await R.run(['cerrar']); await idle();
    await R.check(paso(16).esp);
  } else await jugar([16]);
  const L16 = await G(() => __game.log.map(l => ({ who: l.who, text: String(l.text), tag: l.tag })));
  const iQ = L16.findIndex(l => l.text === 'Aurora, quiero firmar en papel. Mañana.'), iNo = L16.findIndex(l => l.who === 'fax' && l.text === 'NO.');
  const iMe = L16.findIndex(l => l.text === 'Me ha contestado por fax. A un metro.'), iTres = L16.findIndex(l => l.text === 'Para firmar hacen falta tres cosas: hueco, fuente y firma.');
  ok(iQ >= 0 && iNo > iQ && iMe > iNo && iTres > iMe, `la hoja «NO.» y «Me ha contestado por fax. A un metro.», entre la frase de Bruno y la de Aurora (${[iQ, iNo, iMe, iTres]})`);
  ok(!L16.some(l => l.text === '¿Puedo hablar con usted un momento?') && !L16.some(l => /Aurora señala su cartel/.test(l.text)), 'sin texto nuevo: ni la pregunta de la presentación ni el cartel de Aurora');
  ok(await flag('catacumba_presentado') && await flag('catacumba_monton_no') && await flag('acto_2_iniciado') && await G(() => __game.state().inventory.includes('ficha_pagina_7')), 'presentado, la hoja al montón, la ficha y el Acto II');
  await clearLog();
  await G(() => __game.doVerb('hablar', 'teodoro_cuerpodoce')); await idle();
  ok(!(await logHas('¿Puedo hablar con usted un momento?')) && !(await logHas('Me ha contestado por fax. A un metro.')) && await logHas('Sin papel no habla. Es su mejor época.'),
    'después, hablarle a Teodoro no repite el «No.»: va a la memoria («Sin papel no habla…», de Aurora)');
  ok(await flag('teodoro_intentos_n') === 1, 'y la pantallita cuenta: EN MEMORIA: 1');

  // ====================================================================== Acto II
  step('Acto II: la Sala, primera entrada (17), el D1 (8, 5)');
  await jugar(entre(17, 25));
  await clearLog();
  await R.run(['ir', 'sala_amazonas']); await idle();
  ok(await ordenLog('Estamos en el punto tres. Desde marzo. Se está... se avanza.', '¿Sigue siendo marzo?') && await logDe('gervasio_acta', 'Estamos en el punto tres. Desde marzo. Se está... se avanza.')
    && (await G(() => __game.state().dialog)) === null, '[C1] 17: al entrar, la reunión suena sola (Gervasio y Rogelio), sin abrir ningún árbol');
  await clearLog();
  await R.run(['verbo', 'hablar', 'gervasio_acta']); await idle();
  ok(await logHas('Seguimos en el punto tres. Se avanza.') && !(await logHas('Estamos en el punto tres')), 'al hablarle después: «Seguimos en el punto tres. Se avanza.» (no se repite)');
  await R.closeDialog(); await idle();
  await clearLog();
  for (const a of paso(29).acc.filter(a => a[0] !== 'ir')) await R.run(a);
  await idle(); await R.check(paso(29).esp);
  ok(await ordenLog('¿Ocho meses sin confirmar?', '...Ocho meses.', 'Los paso a la web, que allí cabe todo. Pero alguien tiene que llamarles.') && !(await logHas('exnovio')), '[C1] 8: «¿Ocho meses sin confirmar?» / «...Ocho meses.» (sin «exnovio»)');
  ok(await flag('bruno_con_banner') && !(await logHas('espalda desaprovechada')) && await ordenLog('Hueco libre: veintitrés líneas. Impar, y sin faldón.', 'Y llévate mi rotulador de objetivos. Lo que pintes, lo cobro como espacio.'),
    '[C1] 5: el adhesivo, pegado sin globo');
  ok((await logN('Estamos en el punto tres. Desde marzo. Se está... se avanza.')) === 0, 'la reunión no vuelve a sonar sola');
  await guardar(8);                                       // tras el D1, con el adhesivo
  await clearLog();
  await R.run(['ir', 'pecera']); await idle();
  ok(await logDe('yoli_tendencias', '¿Llevas un banner en la espalda? ...Pues convierte.'), '[C1] 5: lo descubre Yoli («...Pues convierte.»)');
  await G(() => __game.setFlag('reunion_terminada', true)); await R.run(['ir', 'pajarera']); await idle();
  await clearLog();
  await R.run(['verbo', 'hablar', 'gervasio_acta']); await idle();
  ok(await logHas('Ese anuncio en la espalda... se agradece. Pero lo hablamos.'), '[C1] 5: y Gervasio (con la reunión acabada, en su mesa)');
  await R.closeDialog(); await idle();
  await R.run(['ir', 'catacumba']); await idle();
  await clearLog();
  await R.run(['verbo', 'hablar', 'aurora_galerada']); await idle();
  ok(await logHas('Llevas un anuncio en la espalda. En esta planta, no.') && !(await flag('bruno_con_banner')), '[C1] 5: y Aurora lo despega');
  await R.closeDialog(); await idle();
  await cargar(8);                                        // (la partida sigue sin la reunión acabada)

  step('[C1] 6: escribir la exclusiva');
  await jugar(entre(30, 36));
  await clearLog();
  await jugar([37]);
  ok(await ordenLog('Treinta y una líneas. Sin adjetivos. Bueno, con uno.', 'Tengo una exclusiva.', 'HERMINIA (IA) › tu pieza · 31 líneas · hueco de la página 7: 23 · sobran: 8') && !(await logHas('vive el Titulator')),
    'Bruno se lo anuncia a la Redacción; la única que contesta es Herminia, midiendo');
  {
    const L = await G(() => __game.log.map(l => ({ who: l.who, text: String(l.text) })));
    const i = L.findIndex(l => l.text === 'Tengo una exclusiva.');
    ok(i >= 0 && L[i].who === 'bruno' && /tu pieza · 31 líneas/.test(L[i + 1] && L[i + 1].text), `nadie levanta la vista: lo siguiente es la pantalla de Herminia (${JSON.stringify(L[i + 1])})`);
  }

  // ====================================================================== Acto III
  step('Acto III: la revelación (12), Pilar (2), el alta y el contador (3)');
  await jugar(entre(38, 39));
  await clearLog();
  await jugar([40]);
  ok(await ordenLog('Y Eutimio no da de alta a nadie sin foto.', 'De julio. El ticket es de julio.', 'Solo salgo de fondo, en las de Eventos.') && !(await logHas('Nadie me ha hecho nunca una foto')), '[C1] 12: Bruno levanta el móvil: «De julio. El ticket es de julio.»');
  ok(await logHas('Fuentes Próximas. Muy próximas: la impresora de los Despachos sale aquí.'), '«Muy próximas» se queda (no está entre las 20)');
  await clearLog();
  await G(() => __game.doVerb('usar', 'ruben', 'movil')); await idle();
  ok(await logDe('ruben', 'De hoy no le vale. El ticket es de julio.'), '[C1] 12: Usar el móvil con Brais: «De hoy no le vale. El ticket es de julio.»');
  await jugar(entre(41, 42));
  await clearLog();
  await jugar([43]);
  ok(await ordenLog('...Entonces se sentó.', 'Ciento doce.', 'Llévatelo. Que conste que ha venido.', 'Sin ponente sé hacerlo. Lo he hecho siempre.') && !(await logHas('asistente consta')) && !(await logHas('CIENTO DOCE')),
    '[C1] 2: «...Entonces se sentó.» → cuenta → «Ciento doce.» (la croqueta y «Sin ponente…», igual)');
  await guardar(9);                                       // antes del alta
  await R.run(['ir', 'cpd']); await idle();
  await clearLog();
  const t0 = await flag('paco_tickets');
  await espiar('tk', '__game.game.state.flags', 'paco_tickets');
  if (capturas) await rapido(false);
  const alta = (async () => { for (const a of paso(44).acc.filter(a => a[0] !== 'ir')) await R.run(a); })();
  if (capturas) {
    // «antes»: ya sin globo, los dos mirando el contador (aún sin bajar)
    if (await until(t => { const st = __game.state(); return __game.log.some(l => String(l.text) === 'Es lo mejor que me ha pasado en la vida.') && !st.speaking.length && st.player.dir === 'up' && __game.getFlag('paco_tickets') === t; }, t0, 90000)) await shot('contador-antes');
    if (await until(t => __game.getFlag('paco_tickets') === t - 1, t0, 30000)) { await sleep(500); await shot('contador-despues'); }
    await rapido(true);
  }
  await alta; await idle(); await R.check(paso(44).esp);
  const tk = [{ v: t0, t: null }, ...await espiado('tk', '__game.game.state.flags', 'paco_tickets')];
  const ult = tk[tk.length - 1];
  ok(tk.length >= 2 && ult.v === t0 - 1 && tk[tk.length - 2].v === t0 && ult.t === 'Es lo mejor que me ha pasado en la vida.',
    `[C1] 3: el contador LED baja uno justo tras «Es lo mejor que me ha pasado en la vida.» (${JSON.stringify(tk)})`);
  ok(await G(() => { const g = __game.game; return g.room && g.room.def.id === 'cpd'; }) && await G(() => { const o = __game.objects().find(o => o.id === 'contador_tickets'); return !!(o && o.screenX > 0 && o.screenX < 320); }), 'el contador está en pantalla');
  ok(!(await logHas('Alta becario Brais. CERRADO.')) && !(await logHas('Baja como Titulator')) && await ordenLog('Es lo mejor que me ha pasado en la vida.', 'El álbum, de vuelta. La foto se queda en el ticket.'),
    '[C1] 3: sin los dos globos de Bruno');

  // ====================================================================== clímax
  step('El clímax: la entrada (9, 4), los remates (1, 10), el empujón (10, 18)');
  await jugar([46]);
  await clearLog();
  await jugar([47]);
  ok(await ordenLog('Perfecto. La 247, como veis, tiene mucho recorrido.', '...y en la fase 3, el papel pasa a ser un recuerdo de marca.') && !(await logHas('proyector se colgó')), '[C1] 9: sin «El proyector se colgó…»');
  ok(await ordenLog('Respondo a todos.', 'Estoy a un metro, Vacante.', 'Por eso.', 'Perfecto. Te lo pongo por escrito.') && await logDe('inigo_sinergia', 'Estoy a un metro, Vacante.') && await logDe('bruno', 'Por eso.'),
    '[C1] 4: «Respondo a todos.» → ÍÑIGO «Estoy a un metro, Vacante.» → BRUNO «Por eso.» → «Perfecto. Te lo pongo por escrito.»');
  await espiar('saludo', '__game.game.actors.ruben', 'custom');
  await jugar([48]);
  const sal = await espiado('saludo', '__game.game.actors.ruben', 'custom');
  ok(sal.some(x => x.v === 'reach' && x.t === '...Eso es una alucinación.') && !(await logHas('Es más barato')), `[C1] 1: el remate A acaba en «...Eso es una alucinación.» y Brais saluda con la mano (${JSON.stringify(sal)})`);
  ok(await ordenLog('¿Evaristo? ¿Otra vez?', 'Cláusula 12: punto de miles y coma decimal. «48,000» son 48 euros.') && !(await logHas('para no cogerle')), '[C1] 10: sin Gervasio dentro del monólogo de Evaristo');
  await guardar(10);                                      // antes del empujón
  await espiar('reloj', '__game.game', 'relojInserto');
  if (capturas) await rapido(false);
  const emp = (async () => { await jugar([49]); })();
  if (capturas) {
    if (await until(() => __game.log.some(l => String(l.text) === 'Tira, Teodoro.'), null, 120000)) { await sleep(250); await shot('reloj-2059'); }
    if (await until(() => __game.log.some(l => String(l.text) === 'Benita. Tira.'), null, 30000)) { await sleep(400); await shot('reloj-2100'); }
    await rapido(true);
  }
  await emp; await idle();
  const rl = await espiado('reloj', '__game.game', 'relojInserto');
  ok(rl.some(x => x.v === '20:59') && rl.some(x => x.v === '21:00'), `[C1] 18: el reloj del inserto, de 20:59 a 21:00 (${JSON.stringify(rl)})`);
  const i59 = rl.findIndex(x => x.v === '20:59'), i00 = rl.findIndex(x => x.v === '21:00');
  ok(i59 >= 0 && i00 > i59 && rl[i00].t === 'Tira, Teodoro.', '…el tic, justo en «Benita. Tira.» (tras «Tira, Teodoro.»)');
  ok(await ordenLog('¿Con táper?', 'Con ticket.', 'Tira, Teodoro.', 'Benita. Tira.', '¿Eso que suena es el papel?', 'Eso es el papel.'), 'el inserto, sin línea nueva');
  ok(await logHas('Era toda mi muestra.') && !(await logHas('Sin Lector Medio')), '[C1] 10: «Era toda mi muestra.»');
  {
    const L = await G(() => __game.log.map(l => `${l.who}|${l.text}`));
    const a = L.findIndex(l => l.includes('Abrígate tú.')), b = L.findIndex(l => l.includes('¡Me ha contestado el periódico!')), c = L.findIndex(l => l.startsWith('tarjeta|FE DE ERRATAS'));
    ok(a >= 0 && b > a && c > b && (await G(() => __game.state().finished && __game.state().finished.flags.juego_terminado)), `la cadena final, igual: «Abrígate tú.» → «¡Me ha contestado el periódico!» → FE DE ERRATAS → fin (${[a, b, c]})`);
  }
  {
    const r = await G(async () => { const p = await import('./content/pistas.js'); return p.RELOJES_EDIFICIO; });
    ok(r === '20:59', `los relojes del edificio siguen en las 20:59 (${r})`);
    const usos = [];
    const scan = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? scan(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
    for (const f of [...scan(path.join(root, 'content')), ...scan(path.join(root, 'engine'))]) if (/relojInserto/.test(fs.readFileSync(f, 'utf8'))) usos.push(path.relative(root, f));
    ok(usos.length === 1 && usos[0] === 'content/escenas/climax.js', `el tic de las 21:00 solo existe en el inserto del clímax (${usos})`);
  }

  // ====================================================================== variantes y partidas
  step('Variantes: el «No.» ya salido (11) y la reunión ya oída en el Acto I (17); partidas guardadas');
  await cargar(7);
  await R.run(['ir', 'catacumba']); await idle();
  await clearLog();
  await G(() => __game.doVerb('hablar', 'teodoro_cuerpodoce')); await idle();
  ok(await logHas('¿Puedo hablar con usted un momento?') && (await logN('Me ha contestado por fax. A un metro.')) === 1, 'Acto I, hablándole primero: la presentación, como siempre');
  await R.run(['ir', 'sala_amazonas']); await idle();
  await R.run(['verbo', 'hablar', 'gervasio_acta']); await idle();
  ok(await logHas('Estamos en el punto tres. Desde marzo. Se está... se avanza.'), 'Acto I: hablar con Gervasio en la reunión (el saludo, la primera vez)');
  await R.closeDialog(); await idle();
  await clearLog();
  await jugar([16]);
  ok(!(await logHas('Me ha contestado por fax. A un metro.')) && (await G(() => __game.log.filter(l => l.who === 'fax' && String(l.text) === 'NO.').length)) === 0
    && await ordenLog('Aurora, quiero firmar en papel. Mañana.', 'Para firmar hacen falta tres cosas: hueco, fuente y firma.'), '[C1] 11: con el «No.» ya salido, el café no lo repite');
  await jugar(entre(17, 25));
  await clearLog();
  await R.run(['ir', 'sala_amazonas']); await idle();
  ok(!(await logHas('Estamos en el punto tres')) && !(await logHas('¿Sigue siendo marzo?')), '[C1] 17: si ya le habló en el Acto I, la reunión no suena sola');
  ok(await terminar(29), 'esta partida se termina');
  // partidas de antes de [C1]: no hay flags nuevos; la del alta pendiente y la de antes del empujón se cargan y acaban
  await cargar(9);
  ok(await terminar(44), 'partida guardada antes del alta: se termina');
  await cargar(10);
  ok(await terminar(49), 'partida guardada antes del empujón: se termina');
} catch (e) {
  failures++;
  console.log('  ✗ ERROR: ' + (e && e.stack || e));
}
await browser.close();
server.close();
const errs = consoleErrors.filter(e => !/favicon/.test(e));
ok(!errs.length, `sin errores en la consola (${errs.slice(0, 3).join(' | ')})`);
console.log(`\n${failures ? `FALLAN ${failures} de ${checks}` : `TODO OK (${checks} comprobaciones)`} en ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(failures ? 1 : 0);
