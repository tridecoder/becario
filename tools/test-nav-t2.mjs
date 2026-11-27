#!/usr/bin/env node
// NAVIDAD · TANDA 2 («LA NAVIDAD EN LA TRAMA»; docs/GUION_PROPUESTA_LIMPIO.md: [N3] trama, [N4], [N5], [N9], [N11], [N12],
// [N13], con [N17]). Se juega con el ratón donde hay que tocar algo; lo demás, por la API de pruebas.
//   · [N17] la cena en la intro («Organiza la cena de Navidad. Cero confirmados.»).
//   · [N5] [N4] la presentación del villano: el brindis a las nueve y media, «Antes de fiestas», y las dos líneas de la
//     cena («He visto tu sondeo»); el sondeo en el ordenador de Bruno; las horas de Eventos (21:30 el brindis y las
//     croquetas, 21:00 la trituradora) y la pista de la abuela («antes de las nueve»).
//   · [N3] el árbol de Navidad en el ladrón de la pantalla de métricas: encendido con el CMS colgado, parpadea con la
//     pantalla en la escena de la pista, se apaga a oscuras («algo con espumillón») y para siempre con la R-3 (el
//     ticket «se ha apagado la Navidad», +319).
//   · [N12] la pila de regalos de Ramírez (Acto I / Acto II con el jamón y el roscón) y Celestino (regalos, la cena);
//     fuera el Ibex de Hidrovoltia.
//   · [N9] el tablón del Vending: «RE: RE: RE: Felices fiestas» (R01) y el «RV:» de Tadeo; [N17] el correo de la cena
//     (14 respuestas que rotan + 25 automáticas) y la excusa del Lector Medio tras leerlo.
//   · [N11] el cuadrante de guardias en sus tres estados (y Reyes para Brais con el rotulador); Íñigo, Teodoro y
//     Gervasio.
//   · [N4] la nota de gasto es la señal de la cena («¿Dos? ¿Y los otros treinta y ocho?» / «Van a la copa.»; el
//     justificante sigue siendo el azúcar), «¿Y esa sí se paga?», el café que falla; Pilar («¿Tiene patrocinador?»),
//     Maripaz (el faldón en el menú), las excusas de Begoña, Evaristo y Gervasio.
//   · [N13] la R12 nueva (Eutimio, el par del duelo, la voz de Íñigo y su acierto).
//   · Puertas antes de tiempo, la abuela, los órdenes --alt y --alt2, y partidas viejas (del juego publicado y de la
//     tanda 1) que cargan y terminan.
//   node tools/test-nav-t2.mjs        (capturas en tools/shots/nav-t2-*.png)
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';
import { STEPS, ALT, ALT2, TODOS, CON_OPCIONALES } from './walk-data.mjs';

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
const logHas = (t) => G(t => __game.log.some(l => String(l.text).includes(t)), t);
const logIdx = (t) => G(t => __game.log.findIndex(l => String(l.text) === t), t);
const ordenLog = async (...ts) => { let p = -1; for (const t of ts) { const i = await G(([t, p]) => __game.log.findIndex((l, k) => k > p && String(l.text) === t), [t, p]); if (i < 0) return false; p = i; } return true; };
const logWho = (t) => G(t => { const l = __game.log.find(l => String(l.text) === t); return l ? l.who : null; }, t);
const clearLog = () => G(() => __game.clearLog());
const rapido = (on) => G(on => __game.skipText(on), on);
const shot = (n) => page.screenshot({ path: path.join(shots, `nav-t2-${n}.png`) });
const opciones = () => G(() => (__game.currentDialogOptions() || []).map(x => x.replace(/^› /, '')));
const estado = (id, sala) => G(([id, s]) => __game.game.getObjState(id, s).state, [id, sala]);

// ---- ratón (como test-nav-t1)
const verA = (id) => G((id) => {
  const g = __game.game, o = __game.objects().find(o => o.id === id) || (g.actors[id] && { x: g.actors[id].x - 10, w: 20 });
  if (!o) return;
  g.camFollow = null; g.camTarget = null; g.camX = Math.max(0, Math.min(g.room.width - 320, Math.round(o.x + o.w / 2 - 160)));
}, id);
const seguir = () => G(() => { __game.game.camFollow = __game.game.G.player; });
/** Para las capturas: Bruno se aparta a la izquierda (no tapa el objeto) y la cámara se centra en él. */
const enFoto = async (id, dx = 70) => {
  await G(([id, dx]) => { const o = __game.objects().find(o => o.id === id); const p = __game.game.player; if (o && p) p.x = Math.max(10, o.x - dx); }, [id, dx]);
  await verA(id); await sleep(350);
};
const clicVerbo = async (v) => { const c = await G(v => __game.verbPos(v), v); await page.mouse.click(c.x, c.y); await sleep(40); };
// (la pila de regalos tapa a Celestino por delante: se pincha por su lado izquierdo, el del jamón, que es solo de ella)
const clicObjeto = async (id) => {
  await verA(id); await sleep(60);
  const c = id === 'pila_regalos' ? await G(() => { const o = __game.objects().find(o => o.id === 'pila_regalos'); return __game.roomPointToClient(o.x + 3, o.y + o.h - 6); })
    : await G(id => __game.screenPos(id), id);
  await page.mouse.click(c.x, c.y);
};
async function raton(verbo, id, esperar = true) {
  await clicVerbo(verbo);
  await clicObjeto(id);
  if (esperar) { await sleep(150); await idle(); await seguir(); }
}
async function ratonCon(verbo, item, id, esperar = true) {
  const c = await G(i => __game.invPos(i), item);
  if (!c) {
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
  for (let k = 0; k < 6; k++) {
    if (!(await until(() => !!__game.currentDialogOptions(), null, 1500))) return;
    const o = await opciones(); if (!o.length) return;
    const i = o.findIndex(x => /^(Me voy|Nada|Mejor no|Gracias, Begoña|Volver|Guardar el móvil|Adiós)/.test(x));
    await G(i => __game.chooseDialog(i), i < 0 ? o.length - 1 : i); await idle();
  }
}
/** Abre el árbol de `quien` con el ratón y elige en orden las opciones (texto o trozo); devuelve las que no estaban. */
async function charla(quien, ops, { cerrar = true } = {}) {
  await raton('hablar', quien, false);
  const faltan = [];
  for (const o of ops) { if (!(await clicOpcion(o))) faltan.push(o); await idle(); }
  if (cerrar) await salir();
  await idle(); await seguir();
  return faltan;
}
const terminarTodo = async () => { await rapido(true); await idle(); };

// ---- partidas
const paso = (n) => TODOS.find(s => s.n === n);         // [simplificación] también los opcionales (26-28, 45)
async function jugar(lista, orden = STEPS) {
  await rapido(true);
  for (const n of lista) {
    const s = orden.find(s => s.n === n) || paso(n);
    for (const a of s.acc) await R.run(a);
    await idle();
    await R.check(s.esp);
  }
}
const CANON = CON_OPCIONALES.map(s => s.n);          // [simplificación] el recorrido de antes, con los opcionales en su sitio (26-28, 45)
const hasta = (n, orden = CANON) => orden.slice(0, orden.indexOf(n));
const desde = (a, b, orden = CANON) => orden.slice(orden.indexOf(a), orden.indexOf(b));
async function nueva() { await rapido(true); await G(() => __game.newGame()); await idle(); }
const guardar = (slot) => G(s => __game.save(s), slot);
const cargar = async (slot) => { await G(s => __game.load(s), slot); await idle(); };
async function partidaVieja(slot, nuevaSlot, cambio) {
  await G(([s, n, c]) => {
    const k = __game.game.slotKey(s), d = JSON.parse(localStorage.getItem(k));
    new Function('st', c)(d.state);
    localStorage.setItem(__game.game.slotKey(n), JSON.stringify(d));
  }, [slot, nuevaSlot, cambio]);
  await cargar(nuevaSlot);
}
// la partida «de la tanda 1» (antes de esta): sin los flags nuevos, con las opciones de una vez que se guardaban por posición
const DE_T1 = `for (const k of ['cena_patrocinada', 'movil_cena_n', 'pecera_reyes_brais', 'vestibulo_regalos_n', 'pecera_ordenador_n']) delete st.flags[k];
  const pos = { 'begona.B_NOTA': ['cero', null, 'varios', 'representacion'], 'evaristo.E0': ['para', 'que', 'llama', 'carpetas', 'contrato', 'begona'],
    'gervasio_puerta.GV_PUERTA': ['acta', 'decide', 'marrones', 'escrito', 'escribo'] };
  for (const [n, ids] of Object.entries(pos)) ids.forEach((id, i) => { if (id && st.dialogs && st.dialogs[n + '.' + id]) { delete st.dialogs[n + '.' + id]; st.dialogs[n + '.' + i] = true; } });
  st.flags.movil_leidos = (st.flags.movil_leidos || 0) & ~((1 << 7) | (1 << 12));`;
// la del juego publicado (antes de la tanda 1, como en test-nav-t1): además, sin el montón ni la presentación del fax
const PUBLICADA = DE_T1 + ` for (const k of Object.keys(st.flags)) if (/^catacumba_(presentado|corta_tu|monton|monton_no|monton_begona|cuadernillo|tecla2|monton_n)$/.test(k)) delete st.flags[k];
  if (Number(st.flags.tadeo_rv_n) > 2) st.flags.tadeo_rv_n = 2;`;
const fin = () => G(() => __game.state().finished);
async function terminar(desdeN, orden = CANON) {
  let terminada = true;
  try { await jugar(orden.slice(orden.indexOf(desdeN))); } catch (e) { terminada = false; console.log('    ' + (e instanceof StepFail ? e.message : e)); }
  return terminada && !!((await fin()) && (await fin()).flags.juego_terminado);
}
async function abuela() {
  return G(async () => {
    __game.clearLog(); __game.skipText(true);
    await __game.scene('pistas');
    return { abuela: __game.log.filter(l => l.who === 'abuela_remedios').map(l => String(l.text)), bruno: __game.log.filter(l => l.who === 'bruno').map(l => String(l.text)), obj: __game.game.state.flags.abuela_obj };
  });
}
async function abuelaEntera() { const out = []; for (let i = 0; i < 3; i++) out.push(await abuela()); return out; }

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();

  // ====================================================================== la intro
  step('[N17] La intro presenta la cena: «Organiza la cena de Navidad. Cero confirmados.» (rótulo del narrador)');
  await rapido(false);
  G(() => __game.newGame());
  ok(await until(() => __game.log.some(l => String(l.text) === 'Organiza la cena de Navidad. Cero confirmados.'), null, 30000), 'el cuarto rótulo del narrador');
  await sleep(700); await shot('intro-cena');
  await terminarTodo();
  ok(await ordenLog('Cero en papel.', 'Organiza la cena de Navidad. Cero confirmados.', '¿Bruno? ¿Has comido? Se te nota en la voz que no has comido.'), 'detrás de «Cero en papel.» y antes de la llamada de la abuela');

  // ====================================================================== el Vestíbulo
  step('[N12] Los regalos de Ramírez (Acto I) y Celestino: regalos → la cena (con el torno abierto)');
  await clearLog();
  await raton('mirar', 'pila_regalos');
  ok(await ordenLog('Una pila de regalos en el mostrador. Todos para «D. Ramírez, Bolsa».', 'Ramírez no viene y le llegan regalos.'), 'Mirar la pila (Acto I)');
  await enFoto('pila_regalos'); await shot('regalos-acto1'); await seguir();
  await raton('coger', 'pila_regalos');
  ok(await logWho('Eso es de Ramírez. Lo custodio yo. Y el jamón me custodia a mí.') === 'celestino', 'Coger la pila: Celestino la custodia');
  // antes del torno: tras la plaza de garaje no sale la de los regalos (pide el torno abierto)
  let falta = await charla('celestino', ['¿Cómo va el Ibex?', '¿Y usted no se aburre aquí?', '¿Cómo se consigue una plaza de garaje?'], { cerrar: false });
  let op = await opciones();
  ok(!falta.length && !op.some(o => o.includes('regalos')) && op.length <= 6, `torno cerrado: tras la plaza, sin «¿Tantos regalos…?» (${op.join(' | ')})`);
  await salir();
  await jugar(desde(2, 8));                                   // chicle, cotilleo, tarjeta, organigrama, torno, café
  await clearLog();
  falta = await charla('celestino', ['¿Tantos regalos para Ramírez?'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && await logHas('Para la plantilla, un código. Para Ramírez, once.') && op.includes('¿Viene a la cena de Navidad?') && op.length <= 6, `torno abierto: «¿Tantos regalos para Ramírez?» → «¿Viene a la cena…?» en su hueco (${op.length} opciones)`);
  await clicOpcion('¿Viene a la cena de Navidad?'); await idle();
  ok(await ordenLog('Treinta años y es la primera vez que me invitan con tarjeta.', 'Voy. Llegaré con los periódicos.'), 'Celestino, el único que dice que sí («Llegaré con los periódicos.»)');
  await salir();

  // ====================================================================== el correo de la cena
  step('[N4] [N17] El correo de la cena (llega al cruzar el torno): 14 respuestas que rotan y 25 automáticas');
  await rapido(false);
  G(() => __game.doVerb('usar', 'movil'));
  ok(await until(() => { const s = __game.state(); return s.phone && s.dialog && s.dialog[0] === 'Llamar a la abuela'; }, null, 10000), 'el menú del móvil');
  await sleep(300);
  await G(() => __game.chooseText('Correo'));
  ok(await until(() => { const s = __game.state(); return s.phone && /^Correo/.test(s.phone.title || '') && s.dialog && s.dialog.some(o => o.includes('RE: (14): Cena de Navidad: 21:30, Mesón')); }, null, 10000), 'la bandeja: el hilo «Cena de Navidad: 21:30, Mesón La Bobina…» · RE: (14)');
  op = await opciones();
  ok(op.findIndex(o => o.includes('RE: (14)')) >= 0 && op.findIndex(o => o.includes('Respuestas automáticas')) >= 0 && op.findIndex(o => o.includes('RE: (14)')) < op.findIndex(o => o.includes('CONFIRMADO') || o.includes('Eventos')), `los dos de la cena, encima de los fijos (${op.slice(0, 4).join(' | ')})`);
  await sleep(300); await shot('correo-cena');
  await rapido(true);
  await clearLog();
  const enBandeja = () => until(() => !!__game.state().dialog && /^Correo/.test((__game.state().phone || {}).title || ''), null, 8000);
  await G(() => __game.chooseText('RE: (14)')); await enBandeja();
  await G(() => __game.chooseText('RE: (14)')); await enBandeja();
  await G(() => __game.chooseText('Respuestas automáticas')); await enBandeja();
  ok(await logWho('Iré a la copa. «Confirmad» no lleva tilde; se la has puesto.') === 'aurora_galerada' && await logWho('RV: Cena de Navidad!! Por si os sirve!!') === 'tadeo_adjunto',
    'el hilo: cada lectura enseña una respuesta (Aurora, luego Tadeo)');
  ok(await ordenLog('25 × Respuesta automática: «RE: Cena de Navidad, viernes, 21:30».', 'Veinticinco fuera hasta el 8.'), 'las automáticas: 25 (14 + 25 = 39, todos menos Bruno)');
  ok(!(await logHas('Se han ido antes de la cena.')) && !(await logHas('Están todos aquí.')), '[N17] fuera «Se han ido antes de la cena.» (y no entra «Están todos aquí.»)');
  await salir(); await salir(); await idle();
  await G(() => __game.waitIdle());

  // ====================================================================== la presentación del villano
  step('[N5] [N4] La presentación del villano: el brindis a las nueve y media «Antes de fiestas» y la cena («He visto tu sondeo»); el árbol');
  await clearLog();
  await rapido(false);
  G(() => __game.gotoRoom('pecera'));
  ok(await until(() => __game.game.getObjState('arbol_navidad', 'pecera').state === 'parpadea', null, 30000), '«Las luces del árbol parpadean» al llegar Íñigo');
  ok(await until(() => __game.log.some(l => String(l.text) === 'A las nueve y media es la cena de Navidad.'), null, 120000), 'Bruno: «A las nueve y media es la cena de Navidad.»');
  await sleep(500); await shot('presentacion-cena');
  await terminarTodo();
  ok(await ordenLog('A las nueve, la Reunión de Dirección aprueba el Plan Cero Papel.', 'Y a las nueve y media, brindis en Eventos. Antes de fiestas. Con croquetas.',
    '¿Sin papel? Pero si mañana firmo yo en papel.'), 'el brindis, a las nueve y media, «Antes de fiestas»');
  ok(await ordenLog('Coste cero, disponibilidad total. Te tengo en la matriz, Vacante.', 'A las nueve y media es la cena de Navidad.', 'Lo sé. He visto tu sondeo: a esa hora no tiene nadie nada.')
    && await logWho('Lo sé. He visto tu sondeo: a esa hora no tiene nadie nada.') === 'inigo_sinergia', 'al irse: la cena tiene villano («He visto tu sondeo…»)');
  ok(await flag('inigo_presentado') && (await estado('arbol_navidad', 'pecera')) == null, 'la escena acaba (inigo_presentado) y el árbol vuelve a su estado');
  // el árbol, encendido con el CMS colgado
  await clearLog();
  await raton('mirar', 'arbol_navidad');
  await raton('coger', 'arbol_navidad');
  await raton('mirar', 'enchufe_pantalla');
  ok(await logHas('Árbol de plástico. El espumillón está pelado. Las luces van y vienen.') && await logWho('Ese árbol lleva once años enchufado. Ya es de la casa.') === 'anselmo_monolito'
    && await logHas('Cinta: «NO DESENCHUFAR». Un ladrón: la pantalla y las luces del árbol.'), 'Mirar/Coger el árbol (Anselmo) y el enchufe: «Un ladrón: la pantalla y las luces del árbol.»');
  await raton('empujar', 'arbol_navidad');
  ok(!(await G(() => (__game.errors || []).length)), 'las demás acciones del árbol, con la respuesta por defecto (sin error)');
  await enFoto('arbol_navidad'); await shot('arbol-encendido'); await seguir();
  // el cuadrante (Acto I) y el sondeo (después de leer el correo de Ramírez)
  await clearLog();
  await raton('mirar', 'cuadrante_guardias');
  ok(await ordenLog('Guardias de fiestas: Nochebuena, Navidad, Nochevieja y Reyes.', 'Las cuatro: Pellejo.'), '[N11] el cuadrante (Acto I): Bruno ×4');
  await enFoto('cuadrante_guardias'); await shot('cuadrante-acto1'); await seguir();
  await jugar(desde(9, 14));                                  // chaqueta, Lector Medio, Gervasio (R07), Titulator ×3, correo de Ramírez
  await clearLog();
  await R.run(['ir', 'pecera']);
  await raton('mirar', 'ordenador_bruno'); await raton('mirar', 'ordenador_bruno'); await raton('mirar', 'ordenador_bruno');
  ok(await ordenLog('Bandeja de entrada. Ramírez sigue preguntando si he podido.', 'Mi sondeo de fechas para la cena: cuatro días, cero votos.', 'Bandeja de entrada. Ramírez sigue preguntando si he podido.')
    && !(await logHas('Solo a la copa')), '[N4] [N17] el ordenador: rota con el sondeo de la cena (sin la columna «Solo a la copa»)');
  // el Lector Medio, tras leer el correo de la cena
  await R.run(['ir', 'pajarera']);
  await clearLog();
  await raton('hablar', 'lector_medio'); await raton('hablar', 'lector_medio');
  ok(await ordenLog('¿Viene a la cena? Cuarenta y cinco euros.', 'A mí lo que me interesa es la economía. Y ahorrar.', 'A mí lo que me interesa es la economía. Y ahorrar.')
    && await G(() => __game.log.filter(l => l.text === '¿Viene a la cena? Cuarenta y cinco euros.').length) === 1, '[N4] el Lector Medio (tras leer el correo de la cena): su grabación de siempre, como excusa (una vez)');
  // Íñigo: «¿Quién hace las guardias de Navidad?» pide el Acto II
  await clearLog();
  falta = await charla('inigo_sinergia', ['¿Usted va a despedir a alguien esta noche?', '¿Y si en la Reunión de Dirección dicen que no?', '¿Y el de Controlling?'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && !op.some(o => o.includes('guardias')), `Íñigo, Acto I: tras «¿Y el de Controlling?» no sale la de las guardias (${op.join(' | ')})`);
  await salir();
  const murm = await G(() => { const a = __game.game.room.def.actors.find(a => a.id === 'inigo_sinergia'); return a && a.murmurs; });
  ok(Array.isArray(murm) && murm.includes('A las nueve y media, croquetas. Si nadie pregunta.'), '[N5] el murmullo de Íñigo: «A las nueve y media, croquetas.»');
  // el tablón del Vending
  step('[N9] El tablón del Vending: el hilo de «Felices fiestas» (R01) y, debajo, el del yogur; el «RV:» de Tadeo');
  await jugar([14]);                                          // Gertrudis (el café), en el Vending
  await clearLog();
  await rapido(false);
  await raton('mirar', 'tablon', false);
  ok(await until(() => __game.log.some(l => String(l.text) === 'En la veinte, uno aprovecha para pedir el informe de cierre. A todos.'), null, 20000), 'Mirar el tablón');
  await sleep(400); await shot('tablon-felices-fiestas');
  await terminarTodo(); await seguir();
  ok(await ordenLog('Un hilo impreso: «RE: RE: RE: Felices fiestas». Cuarenta respuestas.', 'En la veinte, uno aprovecha para pedir el informe de cierre. A todos.',
    'Uno: «Como ya comenté en mi anterior correo, que parece que nadie ha leído...»', 'Respuesta: «Lo leímos todos. Por eso no contestó nadie».') && await flag('rep_01'), 'la R01, del hilo de Felices fiestas (la pareja no cambia)');
  await clearLog();
  await raton('mirar', 'tablon');
  ok(await logHas('Debajo, el hilo del yogur. Doscientas catorce respuestas. Sigue abierto.') && !(await logHas('¿De quién es el yogur?')), 'Mirar otra vez: el del yogur, debajo, como decorado');
  // el «RV:» del Acto I (llegó tras la presentación)
  ok((await flag('tadeo_rv_n')) === 1, 'el «RV:» del Acto I ha llegado');
  await rapido(false);
  G(() => __game.doVerb('usar', 'movil'));
  await until(() => { const s = __game.state(); return s.phone && s.dialog && s.dialog[0] === 'Llamar a la abuela'; }, null, 10000);
  await G(() => __game.chooseText('Correo'));
  const bandejaOk = await until(() => { const s = __game.state(); return s.dialog && s.dialog.some(o => o.includes('Felices fiestas')); }, null, 10000);
  if (!bandejaOk) console.log('    (bandeja: ' + JSON.stringify(await opciones()) + ')');
  await clearLog();
  await G(() => __game.chooseText('Felices fiestas'));
  ok(await until(() => __game.log.some(l => String(l.text) === 'RV: RE: RE: Felices fiestas!! Por si os sirve!!'), null, 20000), 'el correo de Tadeo: «RV: RE: RE: Felices fiestas!! Por si os sirve!!»');
  await sleep(500); await shot('correo-felices-fiestas');
  await terminarTodo();
  ok(await logHas('Ha reenviado las cuarenta respuestas. Ahora son ochenta.') && !(await logHas('40 págs')), 'y Bruno: «Ahora son ochenta.» (el de las cuarenta páginas, aún no: es del Acto III)');
  await salir(); await salir(); await idle();
  // ====================================================================== Maripaz (antes del D1)
  step('[N4] Maripaz antes del D1: «¿Me patrocina la cena de Navidad?» (el árbol, a seis)');
  await R.run(['ir', 'ecosistema']);
  await clearLog();
  await raton('hablar', 'maripaz_remitido', false);
  await until(() => !!__game.currentDialogOptions(), null, 20000);
  op = await opciones();
  ok(op.includes('¿Me patrocina la cena de Navidad?') && op.length <= 6, `antes del D1: la opción, con ${op.length} a la vista`);
  await clicOpcion('¿Me patrocina la cena de Navidad?'); await idle();
  ok(await logHas('¿Cuarenta personas, tres horas, sin una pantalla? Eso no es soporte.') && !(await flag('cena_patrocinada')), 'antes del D1: «Eso no es soporte.» (sin patrocinio)');
  await salir();

  // ====================================================================== Acto I: Eventos y Pilar
  step('[N5] [N4] Eventos (Acto I/II): las croquetas a las 21:30; Pilar: «¿Me organizas la cena de Navidad?»');
  await R.run(['ir', 'eventos']);
  await clearLog();
  await raton('mirar', 'catering_croquetas'); await raton('abrir', 'catering_croquetas'); await raton('mirar', 'focos');
  ok(await logHas('Una campana de catering con un cartel: «21:30». Debajo, croquetas.') && await logHas('¡Ni se te ocurra! A las 21:30. Ni un minuto antes. Ni cinco.')
    && await logHas('El tercero parpadea. Lo dejó así la cena del año pasado. Ya es de la plantilla.'), 'el catering (21:30) y los focos («la cena del año pasado»)');
  await enFoto('catering_croquetas'); await shot('catering-2130'); await seguir();
  await clearLog();
  falta = await charla('pilar_escaleta', ['¿Cuántos eventos habéis empezado este año?', '¿Por qué no baja la cuenta atrás?', '¿Hay catering?', '¿Me organizas la cena de Navidad?']);
  ok(!falta.length && await ordenLog('Croquetas a las 21:30. Si el cierre se retrasa, se enfrían.', '¿Me organizas la cena de Navidad?', '¿Tiene patrocinador?', 'No.', 'Entonces es una cena.',
    'Pero te hago la escaleta. 21:30, cena para cuarenta. 00:45, llegan los cuarenta.'), `Pilar: al final de «Los cinco minutos», se niega con cariño y le regala la escaleta${falta.length ? ' (faltan: ' + falta.join(' | ') + ')' : ''}`);

  await jugar([16]);                                          // el café de Aurora: empieza el Acto II
  await guardar(5);                                            // Acto I recién acabado (para las partidas viejas)

  // ====================================================================== el parpadeo (pista del CMS) con el árbol
  step('[N3] La pista del CMS: las luces del árbol hacen un parpadeo largo y la pantalla se apaga con ellas (una vez)');
  await R.run(['ir', 'catacumba']);
  await jugar(desde(17, 20));                                 // R02, R06 (en la Redacción de papel: aún no se ha pisado la Redacción en el Acto II)
  await clearLog();
  await rapido(false);
  G(() => __game.gotoRoom('pecera'));
  ok(await until(() => __game.game.getObjState('arbol_navidad', 'pecera').state === 'parpadea', null, 30000), 'las luces del árbol, un parpadeo largo');
  await sleep(250); await shot('arbol-parpadeo');
  ok(await until(() => __game.game.getObjState('pantalla_metricas', 'pecera').state === 'negra' && __game.game.getObjState('arbol_navidad', 'pecera').state === 'apagado', null, 10000),
    'y la pantalla de métricas se queda en negro con ellas (el mismo ladrón)');
  await sleep(200); await shot('arbol-y-pantalla-apagados');
  await terminarTodo();
  ok(await ordenLog('¡Ha entrado una pieza!', '...Ya no va.') && (await estado('arbol_navidad', 'pecera')) == null && (await estado('pantalla_metricas', 'pecera')) == null, 'las mismas dos líneas de Yoli; vuelven las luces y la pantalla');
  const tres = await abuelaEntera();
  ok(tres.every(a => a.obj) && !/árbol|luces/i.test(tres.map(a => a.abuela.join(' ') + a.bruno.join(' ')).join(' ')), `la abuela no cambia: no habla del árbol (manda a «${tres[2].obj}»: ${tres[2].bruno.join(' ')})`);
  // a oscuras, el árbol es «algo con espumillón»
  const dark = await G(() => { const o = __game.game.room.def.objects.find(o => o.id === 'arbol_navidad'); return o && o.nameDark; });
  ok(dark === 'algo con espumillón', 'a oscuras, el árbol se llama «algo con espumillón»');
  await jugar([20]);                                           // el apagón (en modo rápido, la ventana dura 0)

  // ====================================================================== la R-3: el ticket de la Navidad
  step('[N3] La R-3 apaga la pantalla y el árbol: «Uno, «se ha apagado la Navidad»» (+319)');
  await R.run(['ir', 'cpd']); await idle();
  const t0 = await flag('paco_tickets');
  await clearLog();
  await rapido(false);
  G(() => __game.doVerb('tirar', 'regleta_r3'));
  await until(() => !!__game.currentDialogOptions(), null, 20000);
  await clicOpcion('R-3');
  ok(await until(() => __game.log.some(l => String(l.text) === 'Trescientos dieciocho dicen «el CMS ya va». Uno, «se ha apagado la Navidad».'), null, 60000), 'Eutimio: el ticket de la Navidad');
  await sleep(500); await shot('ticket-se-ha-apagado-la-navidad');
  await terminarTodo();
  ok((await flag('paco_tickets')) === t0 + 319 && await flag('cms_vivo') && !(await logHas('Trescientos dieciocho tickets nuevos')), `el contador sube +319 (${(await flag('paco_tickets')) - t0}): uno más, el de la Navidad`);
  // la R12 nueva
  step('[N13] La R12 nueva: «Esto hay que cerrarlo antes de fiestas.» / «Antes de fiestas es después de Reyes.»');
  await clearLog();
  await rapido(false);
  await raton('hablar', 'paco_ticket', false);
  await clicOpcion('¿Algún cotilleo del consultor?');
  ok(await until(() => __game.log.some(l => String(l.text) === 'Le contesté: «Antes de fiestas es después de Reyes».'), null, 30000), 'Eutimio cuenta la R12');
  await sleep(500); await shot('r12');
  await terminarTodo(); await salir();
  ok(await ordenLog('Íñigo me pidió el informe del CMS. «Hay que cerrarlo antes de fiestas».', 'Le contesté: «Antes de fiestas es después de Reyes».', 'Me ha puesto en azul. Excusas.')
    && await flag('rep_12') && !(await logHas('luces largas')), 'el sitio y la tercera línea no cambian; fuera las luces largas');
  const r12 = await G(async () => {
    const D = (await import('./content/duelo.js')).default; const C = await import('./content/escenas/climax.js');
    const p = D.pairs.find(p => p.id === 'R12');
    return { a: p.attack, r: p.reply, hurt: D.hurtByPair.inigo.R12, deck: C.DECK_D4.includes('R12') };
  });
  ok(r12.a === 'Esto hay que cerrarlo antes de fiestas.' && r12.r === 'Antes de fiestas es después de Reyes.' && r12.hurt === '...Reyes no estaba en mi roadmap.' && r12.deck,
    'el par del duelo, el acierto de Íñigo («...Reyes no estaba en mi roadmap.»); la piden los mismos (D4)');
  // la pantalla y el árbol, apagados para siempre
  await jugar(desde(24, 26));                                  // R08, R09
  await R.run(['ir', 'pecera']);
  await clearLog();
  await raton('mirar', 'arbol_navidad');
  ok(await logHas('Apagado. Ahora es un perchero con espumillón.'), 'Mirar el árbol con el CMS vivo: «Ahora es un perchero con espumillón.»');
  await enFoto('arbol_navidad'); await shot('arbol-apagado'); await seguir();
  // el cuadrante en el Acto II; Íñigo y las guardias; Teodoro
  await clearLog();
  await raton('mirar', 'cuadrante_guardias');
  ok(await ordenLog('Mis cuatro guardias tienen un pósit encima: «TITULATOR 3000».') && !(await logHas('Es lo primero que me quitan')), '[N11] el cuadrante (Acto II): los pósits del Titulator ([C1] 20: sin «Es lo primero que me quitan…»)');
  await enFoto('cuadrante_guardias'); await shot('cuadrante-acto2'); await seguir();
  await R.run(['ir', 'pajarera']);
  await clearLog();
  falta = await charla('inigo_sinergia', ['¿Quién hace las guardias de Navidad?']);
  ok(!falta.length && await logHas('El Titulator. No tiene familia. Es su ventaja competitiva.'), 'Íñigo (Acto II): «¿Quién hace las guardias de Navidad?» al final de «El plan»');

  // ====================================================================== la Sala, el D1, Maripaz y el patrocinio
  step('[N4] Gervasio en la reunión (la excusa), el D1 y el patrocinio de Maripaz; Pilar no repite el «No.»');
  await R.run(['ir', 'sala_amazonas']);
  await clearLog();
  falta = await charla('gervasio_acta', ['¿Quién tiene reservada la sala?', '¿Viene a la cena de Navidad?']);
  ok(!falta.length && await logHas('Se irá. A la copa.'), 'Gervasio: «¿Viene a la cena de Navidad?» en el hueco de la reserva: «Se irá. A la copa.»');
  await jugar(desde(26, 30));                                  // orden del día, sin turno, tele, D1
  await R.run(['ir', 'ecosistema']);
  await clearLog();
  falta = await charla('maripaz_remitido', ['¿Qué tal con Siestatón?', '¿Me patrocina la cena de Navidad?']);
  ok(!falta.length && await logHas('Ya está. Siestatón: faldón en el menú. Debajo del postre.') && await flag('cena_patrocinada'), 'tras el D1, en el hueco de Siestatón: el faldón en el menú (cena_patrocinada)');
  // con la cena ya patrocinada, Pilar no le pregunta por el patrocinador (Bruno diría «No.»): en una partida aparte
  await guardar(8);
  await G(() => __game.setFlag('cena_patrocinada', true));
  await R.run(['ir', 'eventos']);
  await G(() => { for (const k of Object.keys(__game.game.state.dialogs)) if (/^(elegida:)?pilar\.PE0\.(empezados|reloj|catering|cena)$/.test(k)) delete __game.game.state.dialogs[k]; });
  falta = await charla('pilar_escaleta', ['¿Cuántos eventos habéis empezado este año?', '¿Por qué no baja la cuenta atrás?', '¿Hay catering?'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && !op.includes('¿Me organizas la cena de Navidad?') && op.length <= 6, `con la cena patrocinada, Pilar no pregunta «¿Tiene patrocinador?» (la opción no sale: ${op.join(' | ')})`);
  await salir();
  await cargar(8);

  // ====================================================================== la nota de gasto: la señal de la cena
  step('[N4] La nota de gasto: «La señal de la cena de Navidad.» → «¿Dos? ¿Y los otros treinta y ocho?» / «Van a la copa.»');
  await R.run(['ir', 'administracion']);
  await guardar(6);                                            // Acto II, antes de la nota (para las partidas viejas)
  await clearLog();
  // el café ya no es el camino (falla y vuelve al menú, con la nota)
  falta = await charla('begona_triplicado', ['Quiero presentar una nota de gasto.', 'Café para entender el capitalismo.'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && await ordenLog('¿De Gertrudis? Una invitación es retribución en especie.', 'Se lo comunico a Gertrudis.') && op.includes('Quiero presentar una nota de gasto.') && !(await flag('nota_gasto_presentada')),
    'el café, concepto opcional que falla («retribución en especie»): la nota sigue en el menú');
  await rapido(false);
  await clicOpcion('Quiero presentar una nota de gasto.');
  await clicOpcion('La señal de la cena de Navidad.');
  ok(await until(() => __game.log.some(l => String(l.text) === '«Señal de la cena de Navidad». Importe.'), null, 30000), 'Begoña: «Señal de la cena de Navidad». Importe.');
  await sleep(400); await shot('nota-gasto-senal');
  await clicOpcion('Noventa euros. Dos menús de cuarenta y cinco.');
  ok(await until(() => __game.log.some(l => String(l.text) === 'Van a la copa.'), null, 30000), '«Van a la copa.»');
  await sleep(300); await shot('nota-gasto-van-a-la-copa');
  await rapido(true);
  for (const t of ['Aquí tiene. Un sobre de azúcar. Es casi un ticket.', 'Pues enséñeme cómo es una nota bien hecha']) { ok(await clicOpcion(t), `clic en «${t}»`); await idle(); }
  await idle(); await salir();
  ok(await ordenLog('¿Dos? ¿Y los otros treinta y ocho?', 'Van a la copa.', '¿Y el justificante?', 'Un sobre de azúcar. Caducado. Del bolsillo de Ramírez, por el olor.'), 'cuarenta menús: dos pagados, treinta y ocho «a la copa»; el justificante sigue siendo el azúcar');
  ok(await ordenLog('Gervasio come con quien haga falta. Y lo justifica. Es su gran talento.', '¿Y esa sí se paga?', 'Esa es de trabajo. Lo pone.', 'Te la fotocopio, para que aprendas. Y la tuya, por triplicado.')
    && await flag('nota_gasto_presentada') && await G(() => ['fotocopia_nota_direccion', 'copias_rechazadas'].every(i => __game.state().inventory.includes(i))), 'la nota ejemplar: «¿Y esa sí se paga?» / «Esa es de trabajo. Lo pone.»; fotocopia y taco de copias');
  ok(!(await logHas('IVA espiritual')) && !(await logHas('Me lo invitó la máquina')), 'fuera los dos importes del café');
  await clearLog();
  falta = await charla('begona_triplicado', ['¿Le han pedido algo raro hoy?', '¿Qué le parece Custodia, la de Secretaría?', '¿Viene a la cena de Navidad?']);
  ok(!falta.length && await logHas('Son las 19:07. A las nueve y media no llego.'), 'Begoña: la excusa, en el hueco de «algo raro» → Custodia');
  await clearLog();
  falta = await charla('evaristo_salvedad', ['¿Para qué me ha llamado?', '¿De qué trata?', 'Siga.']);
  falta = falta.concat(await charla('evaristo_salvedad', ['¿Begoña trabaja para usted?', '¿Viene a la cena de Navidad?']));
  ok(!falta.length && await logHas('Le contesto por correo. En tres partes.') && await flag('evaristo_escuchado'), `Evaristo: tras «¿Begoña trabaja para usted?», «Le contesto por correo. En tres partes.»${falta.length ? ' (faltan: ' + falta.join(' | ') + ')' : ''}`);

  // ====================================================================== Teodoro y Gervasio (las guardias)
  step('[N11] Teodoro («Yo vivo aquí», en su hoja) y Gervasio en su mesa («Ganó el que no estaba.»)');
  await jugar(desde(32, 37));                                   // papel, F.P., FUENTE, D2
  await R.run(['ir', 'catacumba']);
  await clearLog();
  falta = await charla('teodoro_cuerpodoce', ['¿Conoce a Herminia, la de Infografía?', '¿Conoce a don Evaristo?', '¿Usted hace guardia en Nochebuena?']);
  ok(!falta.length && await G(() => __game.log.some(l => l.tag === 'HOJA' && l.text === 'YO NO HAGO GUARDIA. YO VIVO AQUÍ.')), 'Teodoro: al final de Herminia → Evaristo, y en la hoja: «YO NO HAGO GUARDIA. YO VIVO AQUÍ.»');
  await R.run(['ir', 'pajarera']);
  await clearLog();
  falta = await charla('gervasio_acta', ['¿Cuántos marrones lleva este año?', '¿Quién hizo el cuadrante de fiestas?']);
  ok(!falta.length && await logHas('Se sorteó en una reunión. Ganó el que no estaba.'), 'Gervasio: en el hueco de los marrones');
  await jugar(desde(37, 40));
  await guardar(7);                                             // Acto III recién empezado

  // ====================================================================== Acto III: Eventos, el cuadrante, Reyes
  step('[N5] [N17] Acto III: la trituradora a las 21:00 (la de la Reunión), la abuela «antes de las nueve»; el cuadrante y Reyes');
  await jugar(desde(40, 43));
  ok(await logHas('Esta tarde Íñigo ha impreso aquí: «Álbum de Eventos: trituradora, 21:00».'), 'Brais: «trituradora, 21:00»');
  const ab = await abuelaEntera();
  ok(ab.some(a => a.bruno.some(b => b === 'Eventos: ver a Pilar antes de las nueve. El álbum está en su trituradora.')) || ab.some(a => a.obj === 'silla_pilar' || a.obj === 'album'),
    `la abuela manda a Eventos (${ab.map(a => a.obj + ': ' + a.bruno.join(' ')).join(' / ')})`);
  await R.run(['ir', 'eventos']); await idle();
  ok(await ordenLog('...ciento diez, ciento once. La 112, sin aparecer.', '21:00, trituradora. 21:30, brindis. Lo tengo todo.') || await logHas('21:00, trituradora. 21:30, brindis. Lo tengo todo.'), 'Pilar: «21:00, trituradora. 21:30, brindis.»');
  await clearLog();
  await raton('mirar', 'trituradora'); await raton('usar', 'trituradora'); await raton('hablar', 'trituradora');
  ok(await logHas('Pilar la ha puesto en la escaleta: 21:00.') && await logHas('¡Quieto! A las 21:00. Ni un minuto antes.') && await logHas('Zumba. Está esperando a las 21:00 como Pilar a las 21:30.'), 'la trituradora, a las 21:00');
  // con la cena ya patrocinada, Pilar no pregunta por el patrocinador a un Bruno que diría «No.» (la opción ya se agotó aquí)
  await jugar(desde(43, 46));                                   // la 112, el álbum, la salida en valor
  await R.run(['ir', 'pecera']);
  await clearLog();
  await ratonCon('usar', 'rotulador_rojo', 'cuadrante_guardias');
  ok(await ordenLog('Tacho «Bruno» en Reyes y pongo «Brais».', 'Me han dado Reyes. Es lo primero que me dan con fecha.') && await logWho('Me han dado Reyes. Es lo primero que me dan con fecha.') === 'ruben' && await flag('pecera_reyes_brais'),
    'tras la salida en valor, con Brais en la Redacción: Reyes, para Brais (rotulador)');
  // (la captura del estado «tras la salida en valor» se hace en una partida aparte, antes de pasarle Reyes)
  await clearLog();
  await raton('mirar', 'cuadrante_guardias');
  ok(await logHas('Reyes: Brais. A rotulador de Comercial. Es su primer turno.'), 'después: «Reyes: Brais…»');
  await enFoto('cuadrante_guardias'); await shot('cuadrante-reyes-brais'); await seguir();
  await clearLog();
  await ratonCon('usar', 'rotulador_rojo', 'cuadrante_guardias');
  ok(!(await logHas('Tacho «Bruno» en Reyes')) && await logHas('Reyes: Brais. A rotulador de Comercial. Es su primer turno.'), 'una vez (la segunda, Bruno lo mira)');
  // el «RV:» de las cuarenta páginas llega en el Acto III
  ok((await flag('tadeo_rv_n')) === 3, '[N9] el «RV:» de las cuarenta páginas ha llegado en el Acto III (tres RV)');
  ok(await terminar(46), 'la partida termina (D3, la Sala, D4 con la R12 nueva, el empujón)');
  ok(await G(() => { const L = __game.log.map(l => String(l.text)); const i = L.findIndex(t => t.includes('Abrígate tú.')), j = L.findIndex(t => t.includes('¡Me ha contestado el periódico!')); return i >= 0 && j > i; }), 'la cadena final, intacta («Abrígate tú.» → «¡Me ha contestado el periódico!»)');

  // ====================================================================== el cuadrante, tras la salida en valor (sin Reyes)
  step('[N11] El cuadrante tras la salida en valor (Bruno ×4 otra vez); el rotulador antes de tiempo no hace nada');
  await cargar(7);
  await R.run(['ir', 'pecera']);
  await clearLog();
  await ratonCon('usar', 'rotulador_rojo', 'cuadrante_guardias');
  ok(!(await flag('pecera_reyes_brais')) && await logHas('Mis cuatro guardias tienen un pósit encima: «TITULATOR 3000».'), 'antes de la salida en valor, el rotulador no cambia nada (Bruno lo mira)');
  await jugar(desde(40, 46));
  await R.run(['ir', 'pecera']);
  await clearLog();
  await raton('mirar', 'cuadrante_guardias');
  ok(await ordenLog('El pósit del Titulator, arrancado. Debajo, otra vez: Bruno, Bruno, Bruno, Bruno.', 'Vuelvo a tener las cuatro guardias. Es lo que tiene constar.'), 'tras la salida en valor: Bruno ×4 otra vez');
  await enFoto('cuadrante_guardias'); await shot('cuadrante-acto3'); await seguir();

  // ====================================================================== Acto II: la pila crece
  step('[N12] Acto II: la pila de regalos crece (el jamón de Hidrovoltia, el roscón del Banco Robledal, el de Optimal Brains)');
  await cargar(5);
  await R.run(['ir', 'vestibulo']); await idle();
  ok(!(await G(() => __game.log.some(l => l.who === 'celestino' && /Hidrovoltia/.test(l.text)))), 'Celestino ya no siembra la opa en el Ibex (fuera Hidrovoltia)');
  await clearLog();
  await raton('mirar', 'pila_regalos'); await raton('mirar', 'pila_regalos');
  ok(await ordenLog('Ha llegado un jamón. De Hidrovoltia. Encima, el roscón del Banco Robledal.', 'Los dos, la misma semana, para el de Bolsa.',
    'Y uno de Optimal Brains: «Para Ramírez (Lector Medio)».', 'Íñigo le hace regalos al cartón.'), 'Mirar la pila (Acto II): el jamón y el roscón; después, el de Optimal Brains');
  await enFoto('pila_regalos'); await shot('regalos-acto2'); await seguir();

  // ====================================================================== órdenes
  step('Otros órdenes (--alt y --alt2): la nota de la cena y el resto llegan en su orden, y terminan');
  for (const [nombre, orden] of [['--alt', ALT], ['--alt2', ALT2]]) {
    await nueva();
    let bien = true;
    try { await jugar(orden.slice(0, orden.indexOf(30) + 1)); } catch (e) { bien = false; console.log('    ' + e.message); }
    ok(bien && await flag('nota_gasto_presentada') && await G(() => __game.log.some(l => l.text === '«Señal de la cena de Navidad». Importe.')), `${nombre}: la nota de gasto, con la señal de la cena`);
    ok(await terminar(orden[orden.indexOf(30) + 1], orden), `${nombre}: termina`);
  }

  // ====================================================================== partidas viejas
  step('Partidas viejas (del juego publicado y de la tanda 1): cargan, migran las opciones por posición y terminan');
  // Acto I (tanda 1): sin el sondeo ni los flags nuevos
  await partidaVieja(5, 15, DE_T1);
  ok(!(await flag('cena_patrocinada')), 'Acto I (tanda 1): carga');
  ok(await terminar(17), 'Acto I (tanda 1): termina');
  // Acto II antes de la nota, del juego publicado: con la nota «importe cero» y «¿Begoña trabaja…?» gastadas por posición
  await partidaVieja(6, 16, PUBLICADA + ` st.dialogs = st.dialogs || {}; st.dialogs['begona.B_NOTA.0'] = true; st.dialogs['evaristo.E0.5'] = true; st.dialogs['gervasio_puerta.GV_PUERTA.2'] = true;`);
  const dlg = await G(() => ({ ...__game.game.state.dialogs }));
  ok(dlg['begona.B_NOTA.cero'] && dlg['evaristo.E0.begona'] && dlg['gervasio_puerta.GV_PUERTA.marrones'] && !dlg['begona.B_NOTA.0'] && !dlg['evaristo.E0.5'] && !dlg['gervasio_puerta.GV_PUERTA.2'],
    'las opciones de una vez guardadas por posición pasan a id (Begoña, Evaristo, Gervasio)');
  await R.run(['ir', 'administracion']);
  await clearLog();
  falta = await charla('evaristo_salvedad', ['¿Viene a la cena de Navidad?']);
  ok(!falta.length && await logHas('Le contesto por correo. En tres partes.'), 'con «¿Begoña trabaja…?» ya gastada en la partida vieja, la excusa de Evaristo sale en su hueco');
  await clearLog();
  falta = await charla('begona_triplicado', ['Quiero presentar una nota de gasto.'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && !op.includes('Nada. Importe cero. No he gastado nada.') && op.includes('La señal de la cena de Navidad.'), `el impreso: «Importe cero» sigue gastada; la señal de la cena, a la vista (${op.join(' | ')})`);
  await salir();
  ok(await terminar(30), 'Acto II (publicado), antes de la nota: termina con la señal de la cena');
  // Acto III del juego publicado: dos RV de Tadeo (el de las cuarenta páginas era el primero)
  await partidaVieja(7, 17, PUBLICADA);
  ok(Number(await flag('tadeo_rv_n')) <= 3, 'Acto III (publicado): carga');
  await R.run(['ir', 'office']); await idle();
  ok((await flag('tadeo_rv_n')) === 3, 'el «RV:» del Acto III llega en la entrada siguiente');
  ok(await terminar(40), 'Acto III (publicado): termina');
  // y una partida de antes de la tanda 1 con más «RV:» de los que hay ahora (la del «RV x5»)
  await partidaVieja(7, 18, PUBLICADA + ' st.flags.tadeo_rv_n = 5;');
  ok((await flag('tadeo_rv_n')) === 3, 'con cinco «RV:» viejos: se queda en tres');
  ok(await terminar(40), 'y termina');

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
