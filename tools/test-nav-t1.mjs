#!/usr/bin/env node
// NAVIDAD · TANDA 1 («EL RECORTE Y EL FAX»; docs/GUION_PROPUESTA_LIMPIO.md: [N15] [N16] [N-FAX], con [N17]).
//   · [N-FAX] Lo que dice Teodoro es una HOJA (engine/hoja.js): sin prefijo «TEODORO (fax):», matricial 5×7 de 38
//     caracteres (con tildes, Ñ, ¿¡ y «»), una hoja por turno (varias líneas en la misma), un clic termina de imprimir y
//     otro pasa; la presentación del Acto I («No.» en inserto, el piloto «SIN PAPEL»), «EN MEMORIA: 1/2/3» sin papel, el
//     vómito de la tarde (la primera hoja en inserto, el resto en ráfaga, el F.P. en papel continuo), la hoja corta en
//     una conversación, Administración por triplicado (membrete, timbre, sello), la réplica larga de la R09 que se sale
//     del papel, el remate (la automática y la hoja que se queda colgando), el montón que crece (estados) y el cuadernillo
//     «PELLEJO, B.», la única hoja en blanco (7.3a) y la hoja de la plaza 1 del epílogo.
//   · [N15] [N16] El recorte: Teodoro mide («Corta tú.»), el tipómetro y la pieza → el menú; las malas ideas las tumban
//     Teodoro y Aurora; «Las ocho de abajo.» → «POR ESO ESTABA ABAJO.» en inserto → la papelera. Las puertas orientan
//     (Aurora, Begoña, Herminia/Leoncio, la ficha, las teclas 1/2/3, la abuela), y no queda ningún 26 %.
//   · Partidas del juego anterior (Acto I, Acto II a mitad del recorte, recortada por Begoña, Acto III): cargan y terminan.
//   · Las conversaciones de Teodoro no se hacen más lentas (medida, sin clics).
//   node tools/test-nav-t1.mjs        (capturas en tools/shots/nav-t1-*.png)
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';
import { STEPS, ALT, ALT2, TODOS } from './walk-data.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const shots = path.join(here, 'shots');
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
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
const G = (fn, a) => page.evaluate(fn, a);
const R = createRunner(page);
const until = async (fn, arg, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn, arg)) return true; await sleep(40); } return false; };
const idle = () => G(() => __game.waitIdle());
const flag = (k) => G(k => __game.getFlag(k), k);
const tiene = (i) => G(i => __game.state().inventory.includes(i), i);
const logHas = (t) => G(t => __game.log.some(l => String(l.text).includes(t)), t);
const logHoja = () => G(() => __game.log.filter(l => l.tag === 'HOJA').map(l => l.text));
const clearLog = () => G(() => __game.clearLog());
const rapido = (on) => G(on => __game.skipText(on), on);
const shot = (n) => page.screenshot({ path: path.join(shots, `nav-t1-${n}.png`) });
const hoja = () => G(() => __game.state().hoja);
const opciones = () => G(() => (__game.currentDialogOptions() || []).map(x => x.replace(/^› /, '')));

// ---- ratón
const verA = (id) => G((id) => {
  const g = __game.game, o = __game.objects().find(o => o.id === id) || (g.actors[id] && { x: g.actors[id].x - 10, w: 20 });
  if (!o) return;
  g.camFollow = null; g.camTarget = null; g.camX = Math.max(0, Math.min(g.room.width - 320, Math.round(o.x + o.w / 2 - 160)));
}, id);
const seguir = () => G(() => { __game.game.camFollow = __game.game.G.player; });
const clicVerbo = async (v) => { const c = await G(v => __game.verbPos(v), v); await page.mouse.click(c.x, c.y); await sleep(40); };
const clicObjeto = async (id) => { await verA(id); await sleep(60); const c = await G(id => __game.screenPos(id), id); await page.mouse.click(c.x, c.y); };
async function raton(verbo, id, esperar = true) {
  await clicVerbo(verbo);
  await clicObjeto(id);
  if (esperar) { await sleep(150); await idle(); await seguir(); }
}
/** Usar/Dar un objeto del inventario con algo de la sala, con el ratón. */
async function ratonCon(verbo, item, id, esperar = true) {
  const c = await G(i => __game.invPos(i), item);
  if (!c) {                                                // fuera de la página del inventario: por la API
    const p = G(([v, i, o]) => __game.doVerb(v, o, i), [verbo, item, id]);
    if (esperar) { await p; await idle(); }
    return;
  }
  await clicVerbo(verbo);
  await page.mouse.click(c.x, c.y); await sleep(60);
  await clicObjeto(id);
  if (esperar) { await sleep(150); await idle(); await seguir(); }
}
async function clicOpcion(texto) {
  if (!(await until(() => !!__game.currentDialogOptions(), null, 30000))) return false;
  // POR ESTADO, no por tiempo (Navidad, tanda 4): el menú ignora los clics de sus primeros 250 ms de reloj del juego
  // (core.js, la guarda del doble toque) y, con la máquina cargada, ese reloj va más lento que el de la pared (cada
  // fotograma cuenta 50 ms como mucho): se espera a que haya pasado y, tras el clic, a que el menú lo haya recogido.
  await until(() => { const c = __game.game.choice; return !c || __game.game.realTime - c.t0 >= 320; }, null, 15000);
  const o = await opciones();
  const i = o.findIndex(x => x === texto || x.includes(texto));
  if (i < 0) return false;
  for (let k = 0; k < 4; k++) {
    await G(() => { window.__menuAntes = __game.game.choice; });
    const p = await G(i => __game.optionPos(i), i);
    if (!p) break;
    if (p.y < 590) {
      await page.mouse.click(p.x, p.y + 2);
      if (await until(() => __game.game.choice !== window.__menuAntes, null, 5000)) return true;
      continue;
    }
    await page.mouse.move(300, 540); await page.mouse.wheel(0, 120); await sleep(120);
  }
  if (await G(() => !!__game.game.choice && __game.game.choice === window.__menuAntes)) await G(i => __game.chooseDialog(i), i);
  return true;
}
async function salir() {
  for (let k = 0; k < 5; k++) {
    const o = await opciones(); if (!o.length) return;
    const i = o.findIndex(x => /^(Me voy|Nada|Mejor no|Gracias)/.test(x));
    await G(i => __game.chooseDialog(i), i < 0 ? o.length - 1 : i); await idle();
  }
}
/** Lanza algo con el texto a velocidad normal y hace la captura cuando `cuando` se cumple (en la página). */
async function capturaEn(lanzar, cuando, nombre, arg, ms = 60000, extra = 300) {
  await rapido(false);
  await G(lanzar, arg);
  const visto = await until(cuando, arg, ms);
  if (visto) { await sleep(extra); await shot(nombre); }
  return visto;
}
const terminarTodo = async () => { await rapido(true); await idle(); };

// ---- partidas
const paso = (n) => TODOS.find(s => s.n === n);         // [simplificación] también los opcionales (26-28, 45)
async function jugar(lista) {
  await rapido(true);
  for (const n of lista) {
    const s = paso(n);
    for (const a of s.acc) await R.run(a);
    await idle();
    await R.check(s.esp);
  }
}
const hasta = (n, orden = STEPS.map(s => s.n)) => orden.slice(0, orden.indexOf(n));
async function nueva() { await rapido(true); await G(() => __game.newGame()); await idle(); }
const guardar = (slot) => G(s => __game.save(s), slot);
const cargar = async (slot) => { await G(s => __game.load(s), slot); await idle(); };
/** Copia la partida del hueco `slot` como «del juego anterior» (quita lo nuevo con `cambio`) y la carga. */
async function partidaVieja(slot, nuevaSlot, cambio) {
  await G(([s, n, c]) => {
    const k = __game.game.slotKey(s), d = JSON.parse(localStorage.getItem(k));
    new Function('st', c)(d.state);
    localStorage.setItem(__game.game.slotKey(n), JSON.stringify(d));
  }, [slot, nuevaSlot, cambio]);
  await cargar(nuevaSlot);
}
const VIEJA = `for (const k of Object.keys(st.flags)) if (/^catacumba_(presentado|corta_tu|monton|monton_no|monton_begona|cuadernillo|tecla2|monton_n)$/.test(k)) delete st.flags[k];`;
const fin = () => G(() => __game.state().finished);
async function terminar(desde, orden = STEPS.map(s => s.n)) {
  let terminada = true;
  try { await jugar(orden.slice(orden.indexOf(desde))); } catch (e) { terminada = false; console.log('    ' + (e instanceof StepFail ? e.message : e)); }
  return terminada && !!((await fin()) && (await fin()).flags.juego_terminado);
}
async function abuela() {
  return G(async () => {
    __game.clearLog(); __game.skipText(true);
    await __game.scene('pistas');
    return { abuela: __game.log.filter(l => l.who === 'abuela_remedios').map(l => String(l.text)), bruno: __game.log.filter(l => l.who === 'bruno').map(l => String(l.text)), obj: __game.game.state.flags.abuela_obj };
  });
}
/** Las tres pistas de la abuela seguidas (nivel 1, 2 y 3) para el objetivo en curso. */
async function abuelaEntera() { const out = []; for (let i = 0; i < 3; i++) out.push(await abuela()); return out; }

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();

  // ====================================================================== motor: la hoja
  step('[N-FAX] Motor: la letra matricial (38 caracteres, tildes, Ñ, ¿¡, «») y la hoja (sin prefijo, una por turno)');
  {
    const H = await G(async () => {
      const M = await import('./engine/hoja.js');
      const raros = [...'ÁÉÍÓÚÜÑ¿?¡!«»0123456789.,:;·€%—-()/"\''].filter(ch => !M.tieneGlifo(ch));
      return { cols: M.COLS, ancho: M.ANCHO, raros, partido: M.partir('CLARO QUE LO SAQUÉ. EL CONTEXTO NO CABÍA EN LA PIEZA.'), may: M.mayus('¿qué tal, año?') };
    });
    ok(H.cols === 38 && H.ancho <= 316, `38 caracteres por renglón; la hoja mide ${H.ancho} px (cabe en 320)`);
    ok(!H.raros.length, `la matricial tiene glifo para tildes, Ñ, ¿¡, «», cifras y signos${H.raros.length ? ': faltan ' + H.raros.join(' ') : ''}`);
    ok(H.partido.every(l => [...l].length <= 38) && H.partido.length === 2, `lo que pasa de 38 se parte en renglones (${JSON.stringify(H.partido)})`);
    ok(H.may === '¿QUÉ TAL, AÑO?', 'mayúsculas de impresora (es-ES): ñ → Ñ, é → É');
  }

  // ====================================================================== Acto I: la presentación, la memoria
  step('[N-FAX] Acto I: la presentación del fax (inserto, «No.», SIN PAPEL) y «EN MEMORIA: 1/2/3», con el ratón');
  await nueva();
  await jugar(hasta(16));                                  // el torno y la Redacción; Aurora aún sin café
  await G(() => __game.gotoRoom('catacumba')); await idle(); await seguir();
  await clearLog();
  await rapido(false);
  await clicVerbo('hablar'); await clicObjeto('teodoro_cuerpodoce');
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && h.hoja.impresas >= 1; }, null, 20000), 'la primera vez que Bruno le habla: el primer plano del fax (inserto) y la hoja sube');
  await sleep(500);
  await shot('presentacion');
  let h = await hoja();
  ok(h.hoja.filas.join('|') === 'NO.' && h.hoja.cabecera === '20:59 · CIERRE' && h.inserto.manos, `la hoja: cabecera «20:59 · CIERRE» y «NO.», con las manos de Teodoro en el plano (${JSON.stringify(h.hoja.filas)})`);
  ok(await until(() => __game.state().hoja.inserto && __game.state().hoja.inserto.pantalla === 'SIN PAPEL', null, 20000), 'tras arrancarla, la pantallita dice «SIN PAPEL» (piloto rojo)');
  await sleep(150); await shot('presentacion-sin-papel');
  await terminarTodo();
  let L = await G(() => __game.log.map(l => ({ who: l.who, text: l.text, tag: l.tag })));
  ok(L.some(l => l.who === 'fax' && l.tag === 'HOJA' && l.text === 'NO.') && !L.some(l => /TEODORO \(fax\)/.test(l.text)), 'el registro: «NO.» como hoja del fax, sin el prefijo «TEODORO (fax):»');
  ok(L.some(l => l.text === '¿Puedo hablar con usted un momento?') && L.some(l => l.text === 'Me ha contestado por fax. A un metro.')
    && L.some(l => l.text === 'Aurora señala su cartel. Aquí nadie me habla sin requisitos.') && !L.some(l => /Y era la última hoja/.test(l.text)), 'las líneas de la presentación (Acto I), literales; fuera «Y era la última hoja…» ([N17])');
  ok(await flag('catacumba_presentado') && !(await flag('teodoro_intentos_n')) && (await flag('catacumba_monton')) === 1 && await flag('catacumba_monton_no'), 'no queda pendiente; la hoja del «No.» es el primer papel del montón');
  const memoria = [];
  for (const [n, linea] of [[1, 'Me ha contestado. Se lo ha quedado la máquina.'], [2, 'En memoria: dos. Me está contestando a plazos.'], [3, 'Tres. Ya me debe una conversación entera.'], [3, 'Tres. Ya me debe una conversación entera.']]) {
    await clearLog(); await rapido(false);
    await clicVerbo('hablar'); await clicObjeto('teodoro_cuerpodoce');
    const visto = await until(n => __game.state().hoja.pantalla === `SIN PAPEL · EN MEMORIA: ${n}`, n, 15000);
    if (n === 2 && visto) { await sleep(200); await shot('memoria'); }
    await terminarTodo();
    memoria.push(visto && await logHas(linea) && !(await hoja()).hoja);
  }
  ok(memoria.every(Boolean), `sin papel: teclea, pita, no sale hoja y la pantallita cuenta «EN MEMORIA: 1», «2», «3» (y se queda en 3), con su línea (${memoria})`);
  await clearLog();
  await raton('mirar', 'fax');
  ok(await logHas('Un fax de 1992. Pantallita: «SIN PAPEL · EN MEMORIA: 3».') && await logHas('Pegatina: «Mantenimiento: Sistemas. Ticket 0.441».'), 'Mirar el fax sin papel: la cifra de la memoria');
  await clearLog();
  await raton('mirar', 'monton_hojas'); await raton('mirar', 'monton_hojas');
  ok(await logHas('Una hoja: «NO.». El suelo lo archiva.') && !(await logHas('Lo primero que me dice.')) && await logHas('Todas las hojas dicen 20:59. El fax también lo ha parado él.'), 'Mirar el montón: la hoja del «NO.» ([C1] 20: sin «Lo primero que me dice.») y, la 2.ª vez, las 20:59');
  await clearLog();
  await raton('coger', 'monton_hojas');
  ok(await logHas('¡Au! Una palmada en la mano. Sin papel, Teodoro se expresa así.'), 'Coger el montón sin papel: la palmada (sin papel no hay hoja que diga «no se toca»)');
  await guardar(5);                                        // Acto I, con la presentación hecha (para la partida vieja)

  // ====================================================================== Acto II: papel, el vómito, la hoja corta
  step('[N-FAX] Acto II: el taco de copias, el vómito de la tarde (inserto + ráfaga + papel continuo), la hoja corta');
  await jugar(STEPS.map(s => s.n).slice(STEPS.findIndex(s => s.n === 16), STEPS.findIndex(s => s.n === 32)));
  await clearLog();
  await G(() => __game.doVerb('mirar', 'copias_rechazadas')); await idle();
  ok(await logHas('Duplicado y triplicado de mi nota de gasto: un taco.') && await logHas('Cada hoja, con su sello de RECHAZADA.'), '[N17] Mirar las copias: un taco');
  await R.run(['ir', 'catacumba']); await idle(); await seguir();
  await clearLog();
  await rapido(false);
  await ratonCon('usar', 'copias_rechazadas', 'fax', false);
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && h.hoja.impresas >= 1 && !h.inserto.manos; }, null, 30000), 'el vómito: la primera hoja en inserto, sin manos (el rodillo arranca solo)');
  await sleep(500); await shot('vomito');
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && h.estilo === 'fp'; }, null, 60000), 'el último pliego, en papel continuo (F.P.)');
  await sleep(300); await shot('vomito-fp');
  await terminarTodo();
  L = await logHoja();
  ok(L[0] === '18:01. RESPUESTA A AURORA: YA LO SÉ.' && L.includes('RESPUESTA A «¿HOLA?»: NO.') && L.includes('RESPUESTA A «¿ME OYE?»: SÍ. POR DESGRACIA.')
    && L.includes('RESPUESTA A TODO LO DEMÁS: VER RESPUESTAS ANTERIORES.') && L.includes('19:12. BENITA, ¿ME OYES? TÚ AGUANTA.') && !L.some(l => /18:42|18:55|19:10/.test(l)),
    '[N17] las respuestas atrasadas, sin hora fija (las tres de Bruno); se quedan las 18:01 y las 19:12');
  ok(L.includes('ESE NO ES MÍO. MÍO, TODO LO DEMÁS.') && await tiene('mensaje_fp') && (await flag('catacumba_monton')) >= 6 && !(await flag('catacumba_monton_no')), `el montón crece con la tarde (${await flag('catacumba_monton')} hojas); Bruno coge el F.P.`);
  await raton('mirar', 'monton_hojas');
  await sleep(100); await shot('monton-pocas');
  // la hoja corta: un turno, una hoja con varias líneas; un clic termina de imprimir, otro la arranca
  await clearLog();
  await rapido(false);
  await clicVerbo('hablar'); await clicObjeto('teodoro_cuerpodoce');
  await clicOpcion('¿Qué le pasa con la web?');
  // (por estado: a medio imprimir; con la máquina cargada el sondeo puede no ver el primer renglón solo)
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && h.filas.length >= 3 && h.impresas >= 1 && h.impresas < h.filas.length; }, null, 20000), 'la hoja corta empieza a imprimirse');
  await page.mouse.click(480, 300);
  await sleep(60);
  h = await hoja();
  ok(h.hoja && h.hoja.impresas === h.hoja.filas.length, `un clic termina de imprimir (${h.hoja && h.hoja.impresas}/${h.hoja && h.hoja.filas.length}) y la hoja sigue`);
  ok(h.hoja.filas.length >= 3 && /ENMARCA/.test(h.hoja.filas.join(' ')) && /EL PAPEL SE ACABA/.test(h.hoja.filas.join(' ')), `las dos líneas de Teodoro van en la misma hoja (${h.hoja.filas.length} renglones)`);
  await sleep(250); await shot('hoja-corta');
  await page.mouse.click(480, 300);
  ok(await until(() => { const h = __game.state().hoja.hoja; return !h || !/ERRATA/.test(h.filas.join(' ')); }, null, 5000), 'otro clic la arranca y sigue');
  await terminarTodo(); await salir();
  L = await logHoja();
  ok(L.includes('EN INTERNET UNA ERRATA SE CORRIGE, CHAVAL. EN PAPEL SE ENMARCA.') && L.includes('SI FIRMA UNO DE LA WEB, EL PAPEL SE ACABA.'), 'las líneas, literales (en mayúsculas)');
  // con papel, el montón «es el archivo»
  await clearLog();
  await raton('coger', 'monton_hojas');
  ok((await logHoja()).includes('ESO ES EL ARCHIVO. NO SE TOCA.'), 'Coger el montón (con papel): «Eso es el archivo. No se toca.»');

  // ====================================================================== D2: la R09 se sale del papel, el remate
  step('[N-FAX] D2: la réplica larga de la R09 se sale del papel; el remate (automática, la que cuelga); el montón le tapa los zapatos');
  await jugar([33, 34]);
  await clearLog();
  await rapido(false);
  const duelo = R.run(['verbo', 'hablar', 'teodoro_cuerpodoce']).then(() => R.run(['opcion', 'Quiero firmar en tu página 7.']))
    .then(() => R.run(['duelo', ['R06', 'R02', 'R09:larga', 'R09', { objeto: 'manual_fax' }]])).then(() => R.run(['cerrar'])).catch(e => e);
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && /CONTESTA/.test(h.hoja.filas.join(' ')); }, null, 40000), 'la entrada del D2, en inserto');
  await sleep(400); await shot('d2-entrada');
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && h.resto; }, null, 120000), 'la larga de la R09: se imprime hasta el borde y sigue fuera del papel');
  h = await hoja();
  ok(h.hoja.filas[0] === 'CLARO QUE LO SAQUÉ. EL CONTEXTO NO CAB' && h.hoja.resto.startsWith('ÍA'), `«…EL CONTEXTO NO CAB» en el borde (${JSON.stringify(h.hoja.filas)} + «${h.hoja.resto}»)`);
  ok(await G(() => __game.game.duelInfo && __game.game.duelInfo.body) === 'CLARO QUE LO SAQUÉ. EL CONTEXTO NO CAB', 'la ventana del fax enseña lo que cabe, sin «—»');
  await sleep(250); await shot('r09-se-sale');
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && h.hoja.estilo === 'automatica'; }, null, 120000), 'el remate: la respuesta automática sale sola, en inserto');
  h = await hoja();
  ok(!h.inserto.manos && h.hoja.cabecera === 'RESPUESTA AUTOMÁTICA', 'sin las manos de Teodoro en el plano; cabecera «RESPUESTA AUTOMÁTICA»');
  await sleep(500); await shot('d2-automatica');
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && /LO MÁS BONITO/.test(h.hoja.filas.join(' ')); }, null, 60000), '«...Es lo más bonito…», en inserto');
  await sleep(600); await shot('d2-lo-mas-bonito');
  await terminarTodo();
  const rd = await duelo;
  ok(!(rd instanceof Error) && await flag('duelo_teodoro_ganado') && await flag('casilla_firma'), 'el D2 se gana (FIRMA hecha)' + (rd instanceof Error ? ': ' + rd.message : ''));
  L = await logHoja();
  ok(L.includes('NO CABE. REPITA EN TREINTA Y OCHO.') && L.includes('...ES LO MÁS BONITO QUE ME HAN ESCRITO EN VEINTINUEVE AÑOS.') && L.includes('BRUNO PELLEJO. TRECE CON ESPACIOS. CABE.')
    && L.includes('ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.'), 'las líneas del D2, sin cambiar de texto');
  ok((await flag('catacumba_monton')) >= 25, `el montón, de golpe, le tapa los zapatos (${await flag('catacumba_monton')} hojas)`);
  await raton('mirar', 'monton_hojas');
  await sleep(100); await shot('monton-zapatos');

  // ====================================================================== el recorte: puertas que orientan
  step('[N15] [N16] El recorte: puertas que orientan antes del corte (y ningún 26 %)');
  await clearLog();
  await jugar([37]);
  ok(await logHas('tu pieza · 31 líneas · hueco de la página 7: 23 · sobran: 8') && await logHas('¿Y quién quita ocho líneas?') && await logHas('Ella no. Ella mide. Quitar le toca al que escribe.'), '[N16] Herminia mide en líneas; Leoncio: «Quitar le toca al que escribe.»');
  await clearLog();
  await G(() => __game.doVerb('dar', 'leoncio_quesitos', 'pieza_opa')); await idle();
  await G(() => __game.doVerb('usar', 'herminia_portatil', 'pieza_opa')); await idle();
  await G(() => __game.doVerb('mirar', 'ficha_pagina_7')); await idle();
  ok(await logHas('Sobran ocho. Te las ha medido ella. Yo te la sostengo, que pesa.') && await logHas('pieza_opa · ya medida · sobran: 8 líneas · sin cambios')
    && await logHas('PIEZA: sobran ocho, dice Herminia. Y quitar me toca a mí.'), 'Leoncio, Herminia y la ficha (PIEZA), sin porcentaje');
  ok(!(await G(() => __game.log.some(l => /26 ?%|0,26/.test(l.text)))), 'ningún 26 % ni 0,26 en lo dicho');
  await clearLog();
  await G(() => __game.doVerb('usar', 'ordenador_bruno', 'pieza_opa')); await idle();
  ok(await logHas('Ya está escrita. Ahora, a la Redacción de papel.'), 'el ordenador de Bruno: «Ya está escrita…» (no corta ahí; [S2] manda a la Redacción de papel)');
  // la abuela, antes del «Corta tú»
  const ab1 = await abuelaEntera();
  ok(ab1[0].abuela.join() === 'Hasta la maquinita de los dibujos sabe cuánto te sobra, hijo.' || ab1.some(a => a.abuela.includes('Cuando a tu abuelo le sobraba pantalón, lo cortaba él. Por el bajo.')), `la abuela: «antes del 1» (Herminia midió) y la pista nueva (${ab1.map(a => a.abuela.join(' ')).join(' | ')})`);
  ok(ab1.some(a => a.abuela.includes('Corta lo de abajo, hijo. Con su regla.') && a.bruno.includes('Redacción de papel: la pieza con el tipómetro. Las ocho de abajo.')) || (await abuela()).abuela.includes('Corta lo de abajo, hijo. Con su regla.'), 'la abuela, nivel 3: «Corta lo de abajo, hijo. Con su regla.» → la pieza con el tipómetro');
  // Administración
  await G(() => __game.gotoRoom('administracion')); await idle(); await seguir();
  await clearLog();
  await raton('mirar', 'cartel_recorte');
  ok(await logHas('«TODA NOTA DE GASTO, POR TRIPLICADO. SIN EXCEPCIONES».') && await logHas('«Firmado: Administración. Original, duplicado y triplicado».'), '[N16] el cartel del triplicado (fuera el del 26 %)');
  await sleep(100); await shot('cartel-triplicado');
  await clearLog();
  await raton('hablar', 'begona_triplicado', false);
  ok(await clicOpcion('Necesito recortar ocho líneas.'), 'Begoña: «Necesito recortar ocho líneas.» sale con la pieza');
  await idle();
  ok(await logHas('Aquí no se cortan líneas, niño. Se rechazan gastos.') && await logHas('Las líneas, a quien las mide. Eso es abajo, en su planta.'), 'Begoña orienta a Teodoro; no corta');
  ok(!(await opciones()).includes('Necesito recortar ocho líneas.'), 'la opción no se repite (una vez)');
  await salir();
  await clearLog();
  await G(() => __game.doVerb('dar', 'begona_triplicado', 'pieza_opa')); await idle();
  ok(await logHas('Las líneas, a quien las mide.') && !(await flag('pieza_recortada')), 'Dar la pieza a Begoña: la misma puerta (y no la recorta)');
  // Redacción de papel: Aurora, las teclas, Teodoro
  await G(() => __game.gotoRoom('catacumba')); await idle(); await seguir();
  await clearLog();
  await raton('hablar', 'aurora_galerada', false);
  ok(await clicOpcion('Me sobran ocho líneas. ¿Qué quito?'), 'Aurora: «Me sobran ocho líneas. ¿Qué quito?»');
  await idle();
  ok(await logHas('Corta por abajo.') && await logHas('Abajo está la conclusión.') && await logHas('Las conclusiones las saca el lector.') && await logHas('Con la regla de Teodoro.')
    && !(await logHas('Por eso está abajo.')), '[N17] «Corta por abajo.» / «Las conclusiones las saca el lector.» / «Con la regla de Teodoro.»');
  await clearLog();
  ok(await clicOpcion('Me sobran ocho líneas. ¿Qué quito?'), 'la opción es repetible');
  await idle();
  ok(await logHas('Por abajo, con la regla de Teodoro. Y sin leer, que te conozco.'), 'la 2.ª vez, la corta');
  await salir();
  await clearLog();
  await G(() => __game.doVerb('dar', 'aurora_galerada', 'pieza_opa')); await idle();
  ok(await logHas('No te sobra texto; te sobra aire.') && await logHas('Yo la corrijo cuando quepa. Antes, que la mida Teodoro.'), 'Dar la pieza a Aurora: «No te sobra texto; te sobra aire.» → Teodoro');
  // las teclas del fax
  await clearLog();
  await ratonCon('usar', 'pieza_opa', 'fax', false);
  ok(await clicOpcion('3: CONTROLLING'), 'Usar la pieza con el fax: las tres teclas');
  await terminarTodo();
  ok(await logHas('Diecisiete comas. Todas en su sitio. Yo solo leo.') && await logHas('Todo el mundo lee y nadie corta. Me va a tocar a mí.') && !(await flag('pieza_recortada')), 'tecla 3: Evaristo «Yo solo leo.»; «…Me va a tocar a mí.»');
  await clearLog();
  await rapido(false);
  await ratonCon('usar', 'pieza_opa', 'fax', false);
  await clicOpcion('2: ADMINISTRACIÓN');
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && h.estilo === 'administracion' && h.impresas === h.filas.length; }, null, 40000), 'tecla 2: llega sola la hoja de Administración');
  h = await hoja();
  ok(h.hoja.membrete === 'ADMINISTRACIÓN · 19:07' && !h.hoja.cabecera, 'con membrete «ADMINISTRACIÓN · 19:07» (sin la cabecera de Teodoro)');
  await sleep(500); await shot('administracion-triplicado');
  await terminarTodo();
  L = await logHoja();
  ok(L.includes('ADMINISTRACIÓN. RECIBIDO A LAS 19:07. ESTO NO ES UNA NOTA DE GASTO.') && L.includes('NO TIENE IMPORTE NI JUSTIFICANTE. DEVUELTO, POR TRIPLICADO.')
    && L.includes('TREINTA Y UNA. TREINTA Y UNA. TREINTA Y UNA.') && L.includes('NO CABE, NO CABE Y NO CABE.') && L.includes('PAGO YO. ES LA PRIMERA PIEZA DE LA WEB QUE ME ENTRA.'), 'tecla 2: devuelta por triplicado; «No cabe, no cabe y no cabe.»; «Pago yo…»');
  ok(await logHas('«Devolución por fax: 0,40 euros». Me ha facturado el rechazo.') && await logHas('¿Una cuarta copia? Eso no existe. Eso acaba en un juzgado.') && await flag('catacumba_monton_begona')
    && !(await flag('pieza_recortada')), 'la factura de 0,40 €; las tres hojas de Begoña, al montón; la pieza sigue entera');
  await clearLog();
  await raton('mirar', 'factura_fax');
  ok(await logHas('Grapada: «Devolución por fax: 0,40 €». Pagado: Teodoro. Lo mira más que a mí.'), 'la factura en la pared de Teodoro');
  for (let i = 0; i < 3; i++) await G(() => __game.doVerb('mirar', 'monton_hojas'));
  await idle();
  ok(await logHas('Tres hojas iguales de Administración. Hasta por fax, por triplicado.'), 'Mirar el montón: las tres hojas de Administración');
  await clearLog();
  await G(() => __game.doVerb('usar', 'fax', 'pieza_opa')); await G(() => __game.chooseText('2: ADM')); await idle();
  ok((await logHoja()).includes('DEVUELTO. YA SE LE DEVOLVIÓ. CONSTA.'), 'tecla 2, otra vez: «DEVUELTO. YA SE LE DEVOLVIÓ. CONSTA.»');
  await G(() => __game.doVerb('usar', 'fax', 'pieza_opa')); await G(() => __game.chooseText('1: BENITA')); await idle();
  ok((await logHoja()).includes('LA BENITA NO TIRA BORRADORES.'), 'tecla 1: la Benita no tira borradores');
  // Teodoro: «Corta tú.», el tipómetro, la ficha antes de tiempo
  await clearLog();
  await G(() => __game.doVerb('dar', 'teodoro_cuerpodoce', 'ficha_pagina_7')); await idle();
  ok((await logHoja()).includes('SOBRAN OCHO LÍNEAS. CÓRTALAS TÚ.'), 'Dar la ficha antes de cortar: «Sobran ocho líneas. Córtalas tú.»');
  await clearLog();
  await ratonCon('dar', 'pieza_opa', 'teodoro_cuerpodoce');
  L = await logHoja();
  ok(L.includes('TREINTA Y UNA LÍNEAS. EL HUECO, VEINTITRÉS.') && L.includes('SOBRAN OCHO. NO CORTO: YO SOLO MIDO. CORTA TÚ.') && await flag('catacumba_corta_tu'), 'Dar la pieza a Teodoro: mide y «Corta tú.»');
  await clearLog();
  await G(() => __game.doVerb('mirar', 'ficha_pagina_7')); await idle();
  ok(await logHas('PIEZA: el tipómetro está en la mesa de Teodoro.'), 'la ficha, tras el «Corta tú»: el tipómetro');
  await clearLog();
  await raton('coger', 'tipometro');
  ok((await logHoja()).includes('COGER, NO. USAR, SÍ. ENCIMA DE TU PIEZA.'), 'Coger el tipómetro con la pieza sin cortar: «Coger, no. Usar, sí…»');
  const abC = await abuelaEntera();
  ok(abC.every(a => a.obj === 'recorte'), 'la abuela sigue en el recorte (no manda a otra parte)');
  await guardar(6);                                        // Acto II, a mitad del recorte (para la partida vieja)

  // ====================================================================== el corte
  step('[N15] El corte: el menú (las malas ideas no se gastan), «Las ocho de abajo.», «POR ESO ESTABA ABAJO.» en inserto, la papelera');
  await clearLog();
  await rapido(false);
  await ratonCon('dar', 'pieza_opa', 'teodoro_cuerpodoce', false);   // la 2.ª vez: empuja el tipómetro
  ok(await until(() => !!__game.currentDialogOptions(), null, 20000), 'Dar la pieza por segunda vez: el menú del corte');
  let o = await opciones();
  ok(o.join('|') === 'El adjetivo.|La cita de F.P.|El primer párrafo.|Una línea de cada párrafo.|Las ocho de abajo.|Mejor no.', `el menú, literal (${o.length} opciones)`);
  ok(await logHas('Ocho líneas. ¿Cuáles?'), '«Ocho líneas. ¿Cuáles?»');
  await sleep(200); await shot('corte-menu');
  await clicOpcion('El adjetivo.');
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && /MEDIA LÍNEA/.test(h.filas.join(' ')) && h.impresas === h.filas.length; }, null, 20000), 'El adjetivo: Teodoro, en hoja corta');
  await sleep(300); await shot('corte-mala');
  for (const [op, linea] of [['La cita de F.P.', 'Sin la cita no hay fuente; y sin fuente, te descoso la ficha.'], ['El primer párrafo.', 'SIN EL PRIMERO, LA NOTICIA EMPIEZA POR «ADEMÁS».'],
    ['Una línea de cada párrafo.', 'Ocho párrafos cojos y una viuda en cada columna. No.']]) {
    await rapido(true);
    ok(await clicOpcion(op), `${op}: el menú vuelve a salir (no se gasta)`);
    await until(() => !!__game.currentDialogOptions(), null, 15000);
    ok(await logHas(linea), `${op} → «${linea}»`);
  }
  ok((await opciones()).length === 6 && !(await flag('pieza_recortada')), 'las equivocadas no se gastan ni cortan');
  await clicOpcion('Mejor no.'); await idle();
  ok(await logHas('Si no la toco, sigue siendo perfecta. Y sigue sin caber.') && !(await G(() => !!__game.currentDialogOptions())), '«Mejor no.» sale del menú');
  // por la otra puerta: usar el tipómetro con la pieza en el bolsillo
  await clearLog();
  await rapido(false);
  await raton('usar', 'tipometro', false);
  ok(await until(() => !!__game.currentDialogOptions(), null, 20000), 'Usar el tipómetro (con la pieza en el bolsillo): el mismo menú');
  await clicOpcion('Las ocho de abajo.');
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && /POR ESO ESTABA ABAJO/.test(h.hoja.filas.join(' ')); }, null, 30000), '«POR ESO ESTABA ABAJO.», en inserto');
  await sleep(700); await shot('corte-buena');
  await terminarTodo();
  ok(await logHas('Las de abajo. Lo que les pasa a los que tienen la cuenta en el Robledal.') && await logHas('Es lo que más me gustaba.') && (await logHoja()).includes('VEINTITRÉS. CABE.')
    && await flag('pieza_recortada') && await tiene('pieza_opa'), 'la buena: Bruno rasga, «Veintitrés. Cabe.», la pieza cortada (`pieza_recortada`)');
  await clearLog();
  await raton('mirar', 'papelera_teodoro');
  ok(await logHas('Ocho líneas en la papelera. Las mejores que he escrito.') && await logHas('Las ha leído una papelera.'), 'la papelera, con las ocho de abajo');
  await sleep(100); await shot('papelera');
  await clearLog();
  await raton('coger', 'papelera_teodoro');
  await G(() => __game.doVerb('usar', 'papelera_teodoro', 'pieza_opa')); await idle();
  await G(() => __game.doVerb('mirar', 'pieza_opa')); await idle();
  await G(() => __game.doVerb('usar', 'tipometro', 'pieza_opa')); await idle();
  await G(() => __game.doVerb('dar', 'teodoro_cuerpodoce', 'pieza_opa')); await idle();
  L = await logHoja();
  ok(L.includes('LO QUE CAE A MI PAPELERA ES DE LA PAPELERA.') && await logHas('Ya tienen las ocho. No le voy a dar las otras veintitrés.') && await logHas('Veintitrés líneas. Las ocho de abajo, en la papelera de Teodoro.')
    && L.includes('YA CABE. SI CORTAS MÁS, ES UN BREVE.') && L.includes('VEINTITRÉS. CABE. AHORA DAME LA FICHA: SIN FICHA NO HAY PÁGINA.'), 'después del corte: la papelera, la pieza, el tipómetro y Teodoro');
  await clearLog();
  await G(() => __game.doVerb('usar', 'fax', 'pieza_opa')); await idle();
  ok(await logHas('Ya cabe. Si la mando otra vez, alguien la va a querer cortar más.'), 'el fax, con la pieza cortada');
  ok(fs.readFileSync(path.join(root, 'content/rooms/pajarera.js'), 'utf8').includes("'UN BECARIO SE CORTA A SÍ MISMO. LA CONCLUSIÓN, DESAPARECIDA'"), '[N15] [N17] el titular de la hazaña del Titulator: «UN BECARIO SE CORTA A SÍ MISMO…»');

  // ====================================================================== 7.3a: la hoja en blanco y el cuadernillo
  step('[N-FAX] 7.3a: «Página 7 cerrada.» en inserto, la única hoja en blanco (para Aurora) y el cuadernillo «PELLEJO, B.»');
  await clearLog();
  await rapido(false);
  await ratonCon('dar', 'ficha_pagina_7', 'teodoro_cuerpodoce', false);
  ok(await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && /PÁGINA 7 CERRADA/.test(h.hoja.filas.join(' ')); }, null, 30000), '«Página 7 cerrada.», en inserto');
  await sleep(500); await shot('pagina-cerrada');
  ok(await until(() => { const h = __game.state().hoja.hoja; return h && h.filas.length === 0; }, null, 60000), 'tras «Ha hablado. En voz alta. Delante de mí.»: una hoja con la cabecera y nada más');
  h = await hoja();
  ok(h.hoja.cabecera === '20:59 · CIERRE' && await logHas('Ha hablado. En voz alta. Delante de mí.'), 'la hoja en blanco: cabecera 20:59');
  await sleep(300); await shot('hoja-en-blanco');
  await terminarTodo();
  L = await G(() => __game.log.map(l => l.text));
  ok(L.filter(t => /^Hoja en blanco/.test(t)).length === 1, 'una sola hoja en blanco en toda la escena');
  ok(await flag('acto_3_iniciado') && await flag('catacumba_cuadernillo') && !(await flag('catacumba_monton')) && (await logHoja()).includes('SI NO HAY ROTATIVA, NO HAY FIRMA.'), 'el montón, grapado en el cuadernillo; el suelo vuelve a empezar');
  await G(() => __game.gotoRoom('catacumba')); await idle();
  ok(!(await G(() => __game.objects().some(o => o.id === 'monton_hojas' && o.visible))), 'el montón no está (vuelve a empezar)');
  await clearLog();
  await raton('mirar', 'cuadernillo');
  ok(await logHas('Teodoro ha grapado las hojas de esta noche. Lomo: «PELLEJO, B.».') && await logHas('Es el primer sitio de la casa donde consto entero.'), 'Mirar el cuadernillo');
  await verA('cuadernillo'); await sleep(100); await shot('cuadernillo');
  await seguir();
  await guardar(7);                                        // Acto III (para la partida vieja)
  // el resto del juego, y el epílogo con la hoja de la plaza 1
  const desde40 = STEPS.map(s => s.n).slice(STEPS.findIndex(s => s.n === 40));
  await clearLog();
  ok(await terminar(40), 'la partida termina (pasos 40-49)');
  ok(await logHas('«PLAZA 1. NO LA USO DESDE 1997. TUYA, CHAVAL. QUE NADIE ME DESEE NADA.»') && await G(() => __game.log.some(l => l.who === 'aviso' && /Plano detalle/.test(l.text))), 'el epílogo: la plaza 1, con el plano detalle de la hoja');
  void desde40;

  // ====================================================================== órdenes alternativos y puertas antes de tiempo
  step('Otros órdenes (--alt y --alt2) y las puertas antes de tiempo');
  for (const [nombre, orden] of [['--alt', ALT], ['--alt2', ALT2]]) {
    await nueva();
    let bien = true;
    try { await jugar(orden.slice(0, orden.indexOf(39))); } catch (e) { bien = false; console.log('    ' + e.message); }
    ok(bien && await flag('pieza_recortada'), `${nombre}: el corte por el tipómetro llega en su orden`);
    ok(await terminar(39, orden), `${nombre}: termina`);
  }
  // antes de tiempo: el tipómetro sin pieza, la papelera aún no está, la tecla 2 sin papel
  await nueva();
  await jugar(hasta(32));
  await G(() => __game.gotoRoom('catacumba')); await idle();
  await clearLog();
  await G(() => __game.doVerb('usar', 'tipometro')); await idle();
  await G(() => __game.doVerb('coger', 'tipometro')); await idle();
  await G(() => __game.doVerb('dar', 'teodoro_cuerpodoce', 'copias_rechazadas')); await idle();
  ok(await logHas('No sé medir en cíceros. En la web medimos en clics y en disgustos.') && await logHas('¡Au! Una palmada en la mano. Sin papel, Teodoro se expresa así.')
    && !(await G(() => __game.objects().some(o => o.id === 'papelera_teodoro' && o.visible))), 'antes de tiempo: el tipómetro sin pieza, la palmada sin papel; la papelera no se ve');
  ok(await G(() => __game.log.some(l => l.who === 'aviso' && /SIN PAPEL/.test(l.text))) && !(await logHas('Teodoro no dice nada. Señala el fax.')), 'Dar las copias sin papel: señala la bandeja (sin línea de Bruno); la pantallita «SIN PAPEL»');
  const abP = await abuela();
  ok(abP.obj === 'papel' || /papel|copias|taco/i.test(abP.abuela.join(' ')), `la abuela, antes del papel, manda al papel (${abP.obj}: ${abP.abuela.join(' ')})`);

  // ====================================================================== partidas viejas
  step('Partidas del juego anterior: Acto I, Acto II a mitad del recorte (y recortada por Begoña), Acto III');
  // Acto I: sin la presentación ni el montón, con dos intentos en memoria y el fax en «imprimiendo»
  await partidaVieja(5, 15, VIEJA + " st.flags.teodoro_intentos_n = 2; delete st.flags.catacumba_presentado; (st.objects = st.objects || {})['catacumba.fax'] = { ...(st.objects['catacumba.fax'] || {}), state: 'imprimiendo' };");
  ok(await flag('catacumba_presentado') && (await flag('catacumba_monton')) === 0 && await G(() => __game.game.getObjState('fax', 'catacumba').state) === 'sin_papel', 'Acto I viejo: Bruno ya conoce a Teodoro (no hay presentación a destiempo); el fax, sin «imprimiendo»');
  await G(() => __game.gotoRoom('catacumba')); await idle();
  await clearLog();
  await G(() => __game.doVerb('hablar', 'teodoro_cuerpodoce')); await idle();
  ok(await logHas('Tres. Ya me debe una conversación entera.') && !(await logHas('¿Puedo hablar con usted un momento?')), 'Acto I viejo: la memoria sigue contando (3)');
  ok(await terminar(16), 'Acto I viejo: termina');
  // Acto II, a mitad del recorte (pieza escrita, sin cortar)
  await partidaVieja(6, 16, VIEJA);
  ok(!(await flag('pieza_recortada')) && (await flag('catacumba_monton')) === 25 && await tiene('pieza_opa'), 'Acto II viejo (pieza sin cortar): carga; el montón, el del D2 ganado');
  ok(await terminar(38), 'Acto II viejo: se corta con el tipómetro y termina');
  // recortada por Begoña en la partida vieja (con la factura vieja de la tecla 2)
  await partidaVieja(6, 17, VIEJA + ' st.flags.pieza_recortada = true; st.flags.catacumba_factura = true;');
  ok(await flag('catacumba_tecla2') && await flag('pieza_recortada'), 'Acto II viejo (recortada por la vía vieja): cuenta como cortada; la factura vieja pasa a ser la de la devolución');
  await G(() => __game.gotoRoom('catacumba')); await idle();
  await clearLog();
  await G(() => __game.doVerb('mirar', 'factura_fax')); await idle();
  ok(await logHas('Devolución por fax: 0,40 €'), 'la factura dice 0,40 €');
  ok(await terminar(39), 'Acto II viejo (recortada): termina');
  // Acto III
  await partidaVieja(7, 18, VIEJA);
  ok(await flag('catacumba_cuadernillo') && !(await flag('catacumba_monton')), 'Acto III viejo: el cuadernillo está; el montón, vacío');
  ok(await terminar(40), 'Acto III viejo: termina');

  // ====================================================================== medida: las conversaciones no se alargan
  step('[N-FAX] Medida (sin clics, texto a velocidad normal): el árbol de Teodoro entero y el vómito de la tarde');
  {
    await nueva();
    await G(() => __game.gotoRoom('catacumba')); await idle();
    const medir = async (prep, lanzar, ops = []) => {
      await rapido(true); await G(prep); await idle();
      await rapido(false);
      const t0 = await G(() => __game.game.time);
      await G(lanzar);
      for (const o of ops) { if (!(await G(() => !!__game.currentDialogOptions()))) break; await G(o => __game.chooseText(o), o); }
      return Math.round((await G(() => __game.game.time)) - t0);
    };
    const arbol = await medir(() => { __game.setFlag('acto_2_iniciado'); __game.setFlag('fax_con_papel'); }, () => __game.doVerb('hablar', 'teodoro_cuerpodoce'),
      ['¿Por qué solo', '¿Con quién habla', '¿Qué le pasa con la web', '¿Conoce a Herminia', '¿Conoce a don Evaristo', 'Me voy']);
    const vomito = await medir(() => { __game.setFlag('fax_con_papel', false); __game.setFlag('teodoro_intentos_n', 3); __game.setFlag('catacumba_presentado', true); __game.giveItem('copias_rechazadas'); },
      () => __game.doVerb('usar', 'fax', 'copias_rechazadas'));
    // antes de la tanda (prefijo «TEODORO (fax):» y un globo por línea): 64 997 ms y 38 365 ms
    ok(arbol <= 64997, `el árbol de Teodoro entero: ${arbol} ms (antes, 64 997 ms)`);
    ok(vomito <= 38365, `el vómito de la tarde, con su inserto: ${vomito} ms (antes, 38 365 ms)`);
  }

  // ====================================================================== legibilidad
  step('[N-FAX] Legibilidad: la línea más larga (38) con tildes, Ñ, ¿¡ y «» en la sala y en el inserto');
  {
    await nueva();
    await G(() => __game.gotoRoom('catacumba')); await idle(); await seguir();
    await G(() => { __game.setFlag('fax_con_papel'); return __game.game.runScript(api => api.setState('fax', 'con_papel'), { label: 'papel' }); });
    const PRUEBA = ['¿«AÑO»? ¡SÍ! ÁÉÍÓÚ Ü Ñ: 0,40 € · 20:59', 'TREINTA Y OCHO CARACTERES, NI UNO MÁS.'];
    ok(PRUEBA.every(l => [...l].length === 38), 'las dos líneas de prueba miden 38');
    await rapido(false);
    G((P) => __game.game.runScript(api => api.hoja('fax', P), { label: 'prueba matricial' }), PRUEBA);
    await until(() => { const h = __game.state().hoja.hoja; return h && h.impresas === h.filas.length; }, null, 10000);
    h = await hoja();
    ok(h.hoja.filas.length === 2 && h.hoja.filas[0] === PRUEBA[0], 'en la sala: dos renglones de 38, sin partir');
    await sleep(200); await shot('legibilidad-sala');
    await terminarTodo();
    await rapido(false);
    G((P) => __game.game.runScript(api => api.hoja('fax', P, { inserto: true }), { label: 'prueba matricial (inserto)' }), PRUEBA);
    await until(() => { const h = __game.state().hoja; return h.inserto && h.hoja && h.hoja.impresas === h.hoja.filas.length; }, null, 15000);
    await sleep(300); await shot('legibilidad-inserto');
    // los píxeles: la tinta de la hoja (#262019) dibuja las 38 columnas dentro del papel
    const tinta = await G(() => {
      const c = document.querySelector('canvas'), x = c.getContext('2d');
      const H = __game.state().hoja.hoja.caja, k = c.width / 320;
      const d = x.getImageData(Math.round(H.x * k), Math.round(H.y * k), Math.round(H.w * k), Math.round(H.h * k)).data;
      let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x26 && d[i + 1] === 0x20 && d[i + 2] === 0x19) n++;
      return n;
    });
    ok(tinta > 400, `la letra se pinta en la hoja (${tinta} px de tinta)`);
    await terminarTodo();
  }

  ok(!consoleErrors.length, `sin errores de consola${consoleErrors.length ? ': ' + consoleErrors.slice(0, 3).join(' | ') : ''}`);
  const errs = await G(() => (__game.errors || []).slice(0, 3).map(e => String(e && (e.msg || e.message) || e)));
  ok(!errs.length, `sin errores del juego${errs.length ? ': ' + errs.join(' | ') : ''}`);
} catch (e) {
  failures++;
  console.log('  ✗ ERROR: ' + (e && e.stack || e));
} finally {
  await browser.close();
  server.close();
}
console.log(`\n${failures ? 'FALLOS' : 'TODO OK'}: ${checks - failures}/${checks} comprobaciones · ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(failures ? 1 : 0);
