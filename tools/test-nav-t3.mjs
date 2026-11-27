#!/usr/bin/env node
// NAVIDAD · TANDA 3 («DECORACIÓN Y OPCIONALES»; docs/GUION_PROPUESTA_LIMPIO.md: [N1] [N2] [N3] resto, [N6], [N7], [N8],
// [N10], [N12] resto, con [N17]). Todo es opcional: se juega con el ratón antes y después de su momento.
//   · [N1] [N12] el cartel «FELICES FIESTAS» sobre los tornos; el decorado de temporada en las diez salas (panorámicas).
//   · [N1] [N6] abrigos en la versión barata: abrigo entero solo Bruno, Yoli, Celestino y Gervasio; bufandas; Maripaz,
//     Íñigo, Pilar y Brais sin nada; Eutimio en manga corta; Teodoro con la manta; Aurora con mitones (tira comparativa).
//   · [N3] el gorro de Papá Noel del Lector Medio (Mirar, en los Despachos y en la Sala; rueda al caer) y el árbol fino.
//   · [N2] los roscones (guardia, Infografía con Herminia, Begoña) y el haba; las catorce cajas junto al 27 (Actos I-II);
//     «¿Y esas habas?» a Brais; el armario vacío con las habas; el calendario de la ferretería.
//   · [N6] el termostato (Mirar rota), la manta de Teodoro (camastro), Gertrudis y Eutimio (murmullos).
//   · [N7] la cesta: el sobre del mostrador (Begoña) y la cadena de Evaristo («¿En qué?» / «En la cesta.»).
//   · [N8] la lotería de Custodia (tras «¿Por qué no se le ve la cara?»).
//   · [N10] la autorrespuesta de Brais («…hasta el 8 de enero») y la de Eutimio («Por eso la tengo puesta.» → la cena).
//   · [N12] los murmullos de Maripaz (la calefacción y los jamones).
//   · Ningún objeto nuevo roba el clic a un personaje ni a un objeto de antes (el ratón, por encima de cada uno); los
//     árboles no pasan de seis opciones; siguen siendo 46 pasos; partidas viejas (juego publicado, tandas 1 y 2) cargan
//     y terminan.
//   node tools/test-nav-t3.mjs        (capturas en tools/shots/nav-t3-*.png)
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';
import { STEPS, TODOS } from './walk-data.mjs';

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
const ordenLog = async (...ts) => { let p = -1; for (const t of ts) { const i = await G(([t, p]) => __game.log.findIndex((l, k) => k > p && String(l.text) === t), [t, p]); if (i < 0) return false; p = i; } return true; };
const logWho = (t) => G(t => { const l = __game.log.find(l => String(l.text) === t); return l ? l.who : null; }, t);
const clearLog = () => G(() => __game.clearLog());
const rapido = (on) => G(on => __game.skipText(on), on);
const shot = (n) => page.screenshot({ path: path.join(shots, `nav-t3-${n}.png`) });
const opciones = () => G(() => (__game.currentDialogOptions() || []).map(x => x.replace(/^› /, '')));
const visible = (id) => G(id => { const o = __game.objects().find(o => o.id === id); return !!(o && o.visible !== false); }, id);

// ---- ratón (como test-nav-t2)
const verA = (id) => G((id) => {
  const g = __game.game, o = __game.objects().find(o => o.id === id) || (g.actors[id] && { x: g.actors[id].x - 10, w: 20 });
  if (!o) return;
  g.camFollow = null; g.camTarget = null; g.camX = Math.max(0, Math.min(g.room.width - 320, Math.round(o.x + o.w / 2 - 160)));
}, id);
const seguir = () => G(() => { __game.game.camFollow = __game.game.G.player; });
/** Para las capturas: Bruno se aparta (no tapa el objeto) y la cámara se centra en él. */
const enFoto = async (id, dx = 70) => {
  await G(([id, dx]) => { const o = __game.objects().find(o => o.id === id); const p = __game.game.player; if (o && p) p.x = Math.max(10, o.x - dx); }, [id, dx]);
  await verA(id); await sleep(350);
};
const clicVerbo = async (v) => { const c = await G(v => __game.verbPos(v), v); await page.mouse.click(c.x, c.y); await sleep(40); };
const clicObjeto = async (id) => { await verA(id); await sleep(60); const c = await G(id => __game.screenPos(id), id); await page.mouse.click(c.x, c.y); };
async function raton(verbo, id, esperar = true) {
  await clicVerbo(verbo);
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
/** Abre el árbol de `quien` con el ratón y elige en orden las opciones; devuelve las que no estaban. */
async function charla(quien, ops, { cerrar = true } = {}) {
  await raton('hablar', quien, false);
  const faltan = [];
  for (const o of ops) { if (!(await clicOpcion(o))) faltan.push(o); await idle(); }
  if (cerrar) await salir();
  await idle(); await seguir();
  return faltan;
}
const terminarTodo = async () => { await rapido(true); await idle(); };

// ---- ningún objeto roba el clic: el ratón, encima de cada uno (en su punto de clic y, si es PNJ, en cabeza y torso)
async function sinSolapes(ids) {
  const mal = [];
  for (const id of ids) {
    // Bruno, lejos (no tapa nada): al otro extremo de la sala
    await G(id => {
      const g = __game.game, o = __game.objects().find(o => o.id === id); if (!o || !g.player) return;
      g.player.x = o.x + o.w / 2 > g.room.width / 2 ? 14 : g.room.width - 14;
    }, id);
    await verA(id); await sleep(120);
    const pts = await G(id => {
      const o = __game.objects().find(o => o.id === id); if (!o) return null;
      if (o.kind === 'actor') return [[0.5, 0.25], [0.5, 0.45], [0.35, 0.6], [0.65, 0.6]].map(([fx, fy]) => __game.roomPointToClient(o.x + o.w * fx, o.y + o.h * fy));
      return [__game.screenPos(id)];
    }, id);
    if (!pts) { mal.push(id + ' (no está)'); continue; }
    for (const p of pts) {
      await page.mouse.move(p.x, p.y); await sleep(70);
      const h = await G(() => __game.state().hover);
      if (h !== id) mal.push(`${id} → ${h}`);
    }
  }
  await page.mouse.move(5, 5); await seguir();
  return mal;
}

/** Tras Mirar (Bruno va a su sitio), el objeto sigue a la vista y clicable: Bruno no se le pone delante. */
async function brunoNoTapa(ids) {
  const mal = [];
  for (const id of ids) {
    await raton('mirar', id);
    await verA(id); await sleep(120);
    const c = await G(id => __game.screenPos(id), id);
    await page.mouse.move(c.x, c.y); await sleep(70);
    const h = await G(() => __game.state().hover);
    if (h !== id) mal.push(`${id} → ${h}`);
  }
  await page.mouse.move(5, 5); await seguir();
  return mal;
}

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
const CANON = STEPS.map(s => s.n);
const desde = (a, b) => CANON.slice(CANON.indexOf(a), CANON.indexOf(b));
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
// la partida «de la tanda 2» (antes de esta): sin el flag nuevo ni las opciones nuevas
const DE_T2 = `delete st.flags.pecera_termostato_n;
  if (st.dialogs) for (const k of Object.keys(st.dialogs)) if (/(custodia\\.CU0\\.loteria|paco\\.P\\.(automatica|cena)|ruben\\.R0\\.habas|evaristo\\.E0\\.(cesta|antes))$/.test(k)) delete st.dialogs[k];`;
// la de la tanda 1 y la del juego publicado (como en test-nav-t2)
const DE_T1 = DE_T2 + ` for (const k of ['cena_patrocinada', 'movil_cena_n', 'pecera_reyes_brais', 'vestibulo_regalos_n', 'pecera_ordenador_n']) delete st.flags[k];
  const pos = { 'begona.B_NOTA': ['cero', null, 'varios', 'representacion'], 'evaristo.E0': ['para', 'que', 'llama', 'carpetas', 'contrato', 'begona'],
    'gervasio_puerta.GV_PUERTA': ['acta', 'decide', 'marrones', 'escrito', 'escribo'] };
  for (const [n, ids] of Object.entries(pos)) ids.forEach((id, i) => { if (id && st.dialogs && st.dialogs[n + '.' + id]) { delete st.dialogs[n + '.' + id]; st.dialogs[n + '.' + i] = true; } });
  st.flags.movil_leidos = (st.flags.movil_leidos || 0) & ~((1 << 7) | (1 << 12));`;
const PUBLICADA = DE_T1 + ` for (const k of Object.keys(st.flags)) if (/^catacumba_(presentado|corta_tu|monton|monton_no|monton_begona|cuadernillo|tecla2|monton_n)$/.test(k)) delete st.flags[k];
  if (Number(st.flags.tadeo_rv_n) > 2) st.flags.tadeo_rv_n = 2;`;
const fin = () => G(() => __game.state().finished);
async function terminar(desdeN) {
  let terminada = true;
  try { await jugar(CANON.slice(CANON.indexOf(desdeN))); } catch (e) { terminada = false; console.log('    ' + (e instanceof StepFail ? e.message : e)); }
  return terminada && !!((await fin()) && (await fin()).flags.juego_terminado);
}
async function abuelaEntera() {
  const out = [];
  for (let i = 0; i < 3; i++) out.push(await G(async () => {
    __game.clearLog(); __game.skipText(true);
    await __game.scene('pistas');
    return __game.log.filter(l => l.who === 'abuela_remedios' || l.who === 'bruno').map(l => String(l.text)).join(' ');
  }));
  return out.join(' ');
}
/** La línea `texto` sale con el texto en marcha; captura y sigue en rápido. */
async function enDirecto(fn, texto, nombre, ms = 30000) {
  await rapido(false);
  const p = fn();
  const visto = await until(t => __game.log.some(l => String(l.text) === t), texto, ms);
  await sleep(450); await shot(nombre);
  await terminarTodo(); await p;
  return visto;
}

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();
  ok(STEPS.length === 42, `[simplificación] 42 pasos en el camino principal (${STEPS.length})`);

  // ====================================================================== el Vestíbulo
  step('[N1] [N12] El cartel «FELICES FIESTAS» sobre los tornos (Mirar), sin robar clics');
  await rapido(true); await G(() => __game.newGame()); await idle();
  await clearLog();
  await raton('mirar', 'cartel_fiestas');
  ok(await logHas('«FELICES FIESTAS». El año, tachado y reescrito cuatro veces. Lo de felices, no.'), 'Mirar el cartel');
  await raton('coger', 'cartel_fiestas'); await raton('empujar', 'cartel_fiestas');
  ok(!(await G(() => (__game.errors || []).length)), 'los demás verbos, con la respuesta por defecto (sin error)');
  await enFoto('cartel_fiestas', 120); await shot('cartel-fiestas'); await seguir();
  let mal = await sinSolapes(['cartel_fiestas', 'celestino', 'pantalla_ibex', 'altavoz_ibex', 'ascensor_vestibulo', 'torno', 'buzon_sugerencias']
    .filter(Boolean));
  mal = mal.filter(m => !/^ascensor_vestibulo \(no está\)/.test(m));
  ok(!mal.length, `Vestíbulo: el ratón encuentra a cada uno en su sitio${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);
  mal = await brunoNoTapa(['cartel_fiestas']);
  ok(!mal.length, `Vestíbulo: Bruno, bajo el cartel, no lo tapa${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);

  // ====================================================================== la Redacción (Acto I, CMS colgado)
  step('[N6] [N2] [N8] La Redacción: el termostato, los roscones, el calendario, la lotería de Custodia; el árbol fino');
  await jugar(desde(2, 9));                                   // chicle, cotilleo, tarjeta, organigrama, torno, café, la Redacción
  await R.run(['ir', 'pecera']); await idle();
  await clearLog();
  await raton('mirar', 'termostato'); await raton('mirar', 'termostato'); await raton('mirar', 'termostato');
  ok(await ordenLog('Termostato: 15 grados. Pósit: «AHORRO. LO PIDE EL LECTOR MEDIO».', 'El cierre es a las 21:00. El termostato no lo sabe.',
    'Termostato: 15 grados. Pósit: «AHORRO. LO PIDE EL LECTOR MEDIO».'), 'el termostato: Mirar rota (15 grados / «El termostato no lo sabe.»)');
  ok(!(await logHas('Trabajo con abrigo')), '[N17] fuera «Trabajo con abrigo, como todos…»');
  await enFoto('termostato', 50); await shot('termostato'); await seguir();
  await clearLog();
  await raton('mirar', 'roscon_guardia'); await raton('usar', 'roscon_guardia'); await raton('coger', 'roscon_guardia');
  ok(await ordenLog('Un roscón de agencia, sin abrir. Aquí nadie corta: el haba organiza la cena.', 'Lo sé porque el año pasado corté yo.',
    'No lo corto. Ya organizo la de este año.', 'No lo corto. Ya organizo la de este año.'), '[N2] el roscón de la guardia: la regla del haba (Bruno cortó el año pasado)');
  await enFoto('roscon_guardia', 90); await shot('roscon-guardia'); await seguir();
  await clearLog();
  await rapido(false);
  await raton('mirar', 'roscon_infografia', false);
  ok(await until(() => __game.log.some(l => String(l.text).includes('riesgo: 8,3 %')), null, 20000), 'Herminia, en su pantalla: «roscón · porciones: 12 · con haba: 1 · riesgo: 8,3 %»');
  await sleep(400); await shot('roscon-infografia');
  await terminarTodo(); await seguir();
  ok(await logWho('No me la juego.') === 'leoncio_quesitos', 'Leoncio: «No me la juego.»');
  await clearLog();
  await raton('abrir', 'calendario_ferreteria');
  ok(await logHas('Diciembre. Regalan la llave inglesa. Anselmo ya la lleva en el cinto.') && !(await logHas('Hay que llegar a diciembre')), '[N1] el calendario: ya es diciembre');
  // el árbol fino (encendido con el CMS colgado)
  await enFoto('arbol_navidad', 40); await shot('arbol-fino');
  { const c = await G(() => { const o = __game.objects().find(o => o.id === 'arbol_navidad'); const a = __game.roomPointToClient(o.x - 14, o.y - 8), b = __game.roomPointToClient(o.x + o.w + 14, o.y + o.h + 6); return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }; });
    await page.screenshot({ path: path.join(shots, 'nav-t3-arbol-fino-detalle.png'), clip: c }); }
  await seguir();
  // la lotería: «¿Me da una libreta?» → «¿Por qué no se le ve la cara?» → la lotería
  await clearLog();
  let falta = await charla('custodia_precinto', [], { cerrar: false });
  let op = await opciones();
  ok(!op.includes('¿Me vende una participación de lotería?') && op.length <= 6, `Custodia, antes de la cara: sin la lotería (${op.length} a la vista)`);
  await clicOpcion('¿Me da una libreta?'); await idle();
  op = await opciones();
  ok(!op.includes('¿Me vende una participación de lotería?'), 'tras la libreta, aún no (va detrás de la cara)');
  await clicOpcion('¿Por qué no se le ve la cara?'); await idle();
  op = await opciones();
  ok(op.includes('¿Me vende una participación de lotería?') && op.length <= 6, `tras la cara, la lotería, en el mismo hueco (${op.length} a la vista)`);
  ok(await enDirecto(() => clicOpcion('¿Me vende una participación de lotería?'), 'El 20.959. Nadie lo cambia: el año que lo cambiemos, toca.', 'loteria'), '[N8] Custodia: «El 20.959…»');
  op = await opciones();
  ok(!op.includes('¿Me vende una participación de lotería?'), 'una vez');
  await salir(); await seguir();
  ok(await logWho('El 20.959. Nadie lo cambia: el año que lo cambiemos, toca.') === 'custodia_precinto', 'la dice Custodia, desde su ventanilla');
  mal = await sinSolapes(['termostato', 'pecera_a_office', 'custodia_precinto', 'timbre_secretaria', 'roscon_guardia', 'monitor_yoli', 'lista_mas_leidas',
    'yoli_tendencias', 'figurantes_web', 'sillas_con_chaqueta', 'ordenador_bruno', 'taza_abandonada', 'roscon_infografia', 'mesa_dibujo', 'leoncio_quesitos',
    'herminia_portatil', 'arbol_navidad', 'enchufe_pantalla', 'cuadrante_guardias', 'mesa_guardia']);
  ok(!mal.length, `Redacción: los objetos nuevos no roban el clic${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);
  mal = await brunoNoTapa(['termostato', 'roscon_guardia', 'roscon_infografia', 'arbol_navidad']);
  ok(!mal.length, `Redacción: Bruno, al acercarse, no tapa el objeto${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);

  // ====================================================================== el correo de Ramírez y el Lector Medio
  step('[N10] La autorrespuesta de Brais («…hasta el 8 de enero»); [N3] el gorro del Lector Medio');
  await R.run(['ir', 'pajarera']); await idle();
  await clearLog();
  await rapido(false);
  await raton('mirar', 'lector_medio', false);
  ok(await until(() => __game.log.some(l => String(l.text) === 'Le han puesto un gorro de Papá Noel. Asiente igual, pero con borla.'), null, 30000), 'Mirar al Lector Medio: «…pero con borla.»');
  await terminarTodo(); await seguir();
  ok(await ordenLog('El Lector Medio: cartón pluma a tamaño real, encargado por Marketing.', 'Ficha: "43 años. Le interesa la economía". Lo demás, tapado con celo.',
    'Aquí se le consulta todo. No ha leído nada. Siempre está de acuerdo.', 'Le han puesto un gorro de Papá Noel. Asiente igual, pero con borla.'), 'un globo más, al final');
  await enFoto('lector_medio', 60); await shot('lector-gorro'); await seguir();
  await R.run(['ir', 'pecera']); await idle();
  await jugar(desde(9, 13));                                    // chaqueta, Lector, Gervasio, Titulator
  await R.run(['ir', 'pecera']); await idle();
  ok(await enDirecto(() => raton('mirar', 'ordenador_bruno'), 'Nunca la mandé. La apunto.', 'autorrespuesta-brais'), 'paso 13, el correo de Ramírez, en directo');
  await R.check(paso(13).esp);
  // [C1] 14: la primera lectura acaba en «Nunca la mandé. La apunto.»; la autorrespuesta de Brais, en el «Mirar» de después
  ok(await ordenLog('Nunca la mandé. La apunto.') && !(await logHas('Estoy fuera hasta el 8 de enero')) && !(await logHas('Muy dentro')),
    'el correo de Ramírez: acaba en «Nunca la mandé. La apunto.» ([C1] 14: sin la autorrespuesta de Brais)');
  await clearLog();
  await raton('mirar', 'ordenador_bruno');
  ok(await ordenLog('Bandeja de entrada. Ramírez sigue preguntando si he podido.', 'Y Brais, fuera de la oficina. Bueno, dentro. Muy dentro.'), '[N10] Mirar (después): «Y Brais, fuera de la oficina. Bueno, dentro. Muy dentro.»');
  ok(!(await logHas('desde julio')), 'fuera «desde julio»');
  await clearLog();
  await R.run(['ir', 'pajarera']); await idle();
  await raton('mirar', 'lector_medio');
  ok(await logHas('Con la chaqueta de Ramírez parece más medio.') && !(await logHas('pero con borla')), 'con la chaqueta, el «Mirar» de la chaqueta (el gorro sigue en el arte)');
  // el correo, en directo (para la captura): se lee otra vez con Mirar en el ordenador ya no; la captura es la del borrador
  // ====================================================================== el Vending: Gertrudis
  step('[N6] Gertrudis calienta: el murmullo nuevo (y fuera «LIMPIEZA AUTOMÁTICA»)');
  const murG = await G(async () => (await import('./content/actors.js')).default.gertrudis.murmurs);
  ok(murG.includes('SE ME ACERCAN A CALENTARSE LAS MANOS. SALUDAR, NO SALUDA NADIE.') && !murG.some(m => /LIMPIEZA AUTOM/.test(m)), `murmullos de Gertrudis: ${murG.join(' | ')}`);
  const murM = await G(async () => (await import('./content/actors.js')).default.maripaz_remitido.murmurs);
  ok(murM.includes('En la planta 2 hay calefacción. La paga Comercial.') && murM.includes('Hidrovoltia manda jamones. Quien manda jamones compra robapáginas.')
    && !murM.some(m => /ofrecido por|polígono/.test(m)), '[N6] [N12] murmullos de Maripaz: la calefacción y los jamones (fuera «ofrecido por» y el incendio)');
  await jugar([14, 15]);
  // el murmullo, de verdad: el ratón encima de Gertrudis 0,7 s (el segundo de su lista)
  await rapido(false);
  let nuevoG = false;
  for (let k = 0; k < 5 && !nuevoG; k++) {            // (el motor solo murmura con la sala en calma: se reintenta)
    await idle(); await page.mouse.move(5, 5); await sleep(300);
    await G(() => { const M = __game.game.murmur; M.last = {}; M.idx = M.idx || {}; M.idx.gertrudis = 0; });
    await verA('gertrudis'); await sleep(100);
    const cg = await G(() => __game.screenPos('gertrudis'));
    await page.mouse.move(cg.x, cg.y);
    nuevoG = await until(() => __game.log.some(l => l.text === 'SE ME ACERCAN A CALENTARSE LAS MANOS. SALUDAR, NO SALUDA NADIE.'), null, 5000);
  }
  ok(nuevoG, 'con el ratón encima, Gertrudis murmura «SE ME ACERCAN A CALENTARSE LAS MANOS…»');
  await sleep(300); await shot('gertrudis-calienta');
  await page.mouse.move(5, 5); await seguir();
  await terminarTodo();
  await jugar([16]);                                             // el café de Aurora: empieza el Acto II
  await guardar(5);                                              // Acto II recién empezado (para las partidas viejas)

  // ====================================================================== la Redacción de papel: la manta
  step('[N6] La manta de Teodoro: el camastro, sin ella');
  await clearLog();
  await raton('coger', 'camastro');
  ok(await logHas('La manta de cuadros no está. La lleva Teodoro puesta, doblada en cuatro.'), 'Coger el camastro: la manta la lleva Teodoro');
  ok(await G(async () => { const A = (await import('./content/actors.js')).default; return Array.isArray(A.teodoro_cuerpodoce.doll.manta) && !!A.aurora_galerada.doll.mitones; }), 'arte: Teodoro con la manta por los hombros, Aurora con mitones');
  await enFoto('camastro', 60); await shot('manta-teodoro'); await seguir();

  // ====================================================================== Sistemas: las cajas, Eutimio
  step('[N2] [N10] [N6] Sistemas: las catorce cajas de roscón (Actos I-II), la respuesta automática de Eutimio y la cena');
  await jugar(desde(17, 21));                                    // R02, R06, el apagón
  await R.run(['ir', 'cpd']); await idle();
  await clearLog();
  ok(await visible('cajas_roscon'), 'las cajas, a la vista (Acto II)');
  await raton('mirar', 'cajas_roscon'); await raton('coger', 'cajas_roscon');
  ok(await logHas('Catorce cajas de roscón, vacías, junto al 27. Abiertas por dentro.') && await logWho('Son de los proveedores de servidores. Bajan llenas. Suben así.') === 'paco_ticket',
    'Mirar las cajas; Coger: Eutimio («Bajan llenas. Suben así.»)');
  await enFoto('cajas_roscon', 40); await shot('cajas-roscon'); await seguir();
  const murE = await G(() => { const a = __game.game.room.def.actors.find(a => a.id === 'paco_ticket'); return a && a.murmurs; });
  ok(Array.isArray(murE) && murE.includes('Arriba no hay calefacción. Aquí hay cuarenta servidores. No subo.') && !murE.some(m => /nunca se van a casa/.test(m)), '[N6] el murmullo de Eutimio (fuera «Los tickets nunca se van a casa»)');
  ok(await G(async () => (await import('./content/actors.js')).default.paco_ticket.doll.sleeves === 'short'), 'arte: Eutimio, en manga corta');
  // la cadena: sistemas → existir → sol → Tadeo → la automática → la cena
  falta = await charla('paco_ticket', ['¿Tú eres el de Sistemas?', '¿Me abres un ticket a mí? Para existir.', '¿Cuándo fue la última vez que viste el sol?'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && !op.some(o => /respuesta automática|cena de Navidad/.test(o)) && op.length <= 6, `Eutimio, antes de Tadeo: ni la automática ni la cena (${op.join(' | ')})`);
  await clicOpcion('¿Te escribe mucho Tadeo?'); await idle();
  op = await opciones();
  ok(op.includes('¿Tienes puesta la respuesta automática?') && !op.includes('¿Vienes a la cena de Navidad?') && op.length <= 6, `tras Tadeo, la automática, en el mismo hueco (${op.length} a la vista)`);
  ok(await enDirecto(() => clicOpcion('¿Tienes puesta la respuesta automática?'), 'Por eso la tengo puesta.', 'respuesta-automatica'), 'Eutimio: «Por eso la tengo puesta.»');
  ok(await ordenLog('Hasta el 8 de enero.', 'Pero si estás aquí.', 'Por eso la tengo puesta.') && await logWho('Pero si estás aquí.') === 'bruno', '«Hasta el 8 de enero.» / «Pero si estás aquí.» / «Por eso la tengo puesta.»');
  op = await opciones();
  ok(op.includes('¿Vienes a la cena de Navidad?') && !op.includes('¿Tienes puesta la respuesta automática?') && op.length <= 6, 'y detrás, la cena');
  await clicOpcion('¿Vienes a la cena de Navidad?'); await idle();
  ok(await logWho('Yo no subo. Y la calle, para mí, es subir.') === 'paco_ticket', '«Yo no subo. Y la calle, para mí, es subir.»');
  await salir(); await seguir();
  mal = await sinSolapes(['cajas_roscon', 'armarios', 'regleta_r3', 'armario_27', 'armario_27_bajo', 'ventilador', 'paco_ticket']);
  ok(!mal.length, `Sistemas: las cajas no roban el clic${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);
  mal = await brunoNoTapa(['cajas_roscon']);
  ok(!mal.length, `Sistemas: Bruno, junto a las cajas, no las tapa${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);

  // ====================================================================== Administración: la cesta, el roscón, Evaristo
  step('[N7] [N2] Administración: el sobre de la cesta, el roscón de los tres sellos y la cesta con Evaristo');
  await jugar(desde(21, 31));                                     // la R-3 … la nota de gasto
  await R.run(['ir', 'administracion']); await idle();
  await clearLog();
  await raton('mirar', 'sobre_cesta');
  await raton('coger', 'sobre_cesta'); await raton('mirar', 'roscon_begona');
  ok(await logHas('La cesta de Navidad de este año: un sobre con un código.') && await logWho('Una por empleado. Usted no es empleado: es convenio.') === 'begona_triplicado'
    && await logHas('Un roscón con tres sellos: ORIGINAL, DUPLICADO y TRIPLICADO. Entero.'), 'el sobre (Mirar; Coger: Begoña) y el roscón de Begoña');
  ok(!(await logHas('En la cesta.')), 'el «Mirar» del sobre no gasta el chiste del descuento');
  await enFoto('roscon_begona', 120); await shot('cesta-y-roscon-begona'); await seguir();
  mal = await sinSolapes(['sobre_cesta', 'roscon_begona', 'sellos', 'tazas_begona', 'ventanilla', 'begona_triplicado', 'puerta_controlling', 'evaristo_salvedad']);
  ok(!mal.length, `Administración: el sobre y el roscón no roban el clic${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);
  mal = await brunoNoTapa(['sobre_cesta', 'roscon_begona']);
  ok(!mal.length, `Administración: Bruno, junto al mostrador, no tapa el sobre ni el roscón${mal.length ? ' (' + mal.join(', ') + ')' : ''}`);
  await jugar([31]);                                              // Evaristo: el correo
  falta = await charla('evaristo_salvedad', [], { cerrar: false });
  op = await opciones();
  ok(op.includes('¿Qué hay en esas carpetas?') && !op.includes('¿Ha visto mi contrato?') && !op.some(o => /cesta|las de antes/.test(o)) && op.length <= 6,
    `Evaristo: la cadena empieza en las carpetas (${op.join(' | ')})`);
  await clicOpcion('¿Qué hay en esas carpetas?'); await idle();
  op = await opciones();
  ok(op.includes('¿Ha visto mi contrato?') && !op.includes('¿Ha visto la cesta de este año?'), 'carpetas → contrato');
  await clicOpcion('¿Ha visto mi contrato?'); await idle();
  op = await opciones();
  ok(op.includes('¿Ha visto la cesta de este año?') && op.length <= 6, `contrato → la cesta (${op.length} a la vista)`);
  ok(await enDirecto(() => clicOpcion('¿Ha visto la cesta de este año?'), 'En la cesta.', 'cesta-evaristo'), '«En la cesta.»');
  ok(await ordenLog('Este año, la cesta es un código de descuento.', '¿En qué?', 'En la cesta.') && await logWho('¿En qué?') === 'bruno' && await logWho('En la cesta.') === 'evaristo_salvedad',
    '[N7] «Este año, la cesta es un código de descuento.» / «¿En qué?» / «En la cesta.»');
  op = await opciones();
  ok(op.includes('¿Cómo eran las de antes?') && op.length <= 6, 'la cesta → «¿Cómo eran las de antes?»');
  await clicOpcion('¿Cómo eran las de antes?'); await idle();
  ok(await logWho('La del 94 traía un jamón. Siete kilos doscientos. Lo pesé.') === 'evaristo_salvedad', '«La del 94 traía un jamón. Siete kilos doscientos. Lo pesé.»');
  op = await opciones();
  ok(!op.some(o => /carpetas|contrato|cesta|las de antes/.test(o)), 'las cuatro, una vez');
  await salir(); await seguir();
  await guardar(6);                                                // Acto II, tras la nota (para las partidas viejas)

  // ====================================================================== Acto III: las habas
  step('[N2] Acto III: las cajas se recogen; «¿Y esas habas?» a Brais; el armario vacío con las catorce habas');
  await jugar(desde(32, 41));                                      // papel, F.P., FUENTE, D2, pieza, recorte, página 7, el armario
  await R.run(['ir', 'cpd']); await idle();
  ok(!(await visible('cajas_roscon')), 'en el Acto III, las cajas ya no están');
  falta = await charla('ruben', ['UN BECARIO VIVE EN UN ARMARIO Y FACTURA COMO UN BANCO'], { cerrar: false });
  op = await opciones();
  ok(!falta.length && !op.includes('¿Y esas habas?') && op.length <= 6, `Brais, antes de «lo primero»: sin las habas (${op.join(' | ')})`);
  await clicOpcion('¿Qué es lo primero que vas a hacer fuera?'); await idle();
  op = await opciones();
  ok(op.includes('¿Y esas habas?') && op.length <= 6, `tras «lo primero», «¿Y esas habas?», en el mismo hueco (${op.length} a la vista)`);
  ok(await enDirecto(() => clicOpcion('¿Y esas habas?'), 'Llevo catorce habas. Como no consto, no me toca organizar nada.', 'habas-brais'), 'Brais: «Llevo catorce habas…»');
  ok(await logWho('Llevo catorce habas. Como no consto, no me toca organizar nada.') === 'ruben', 'la dice Brais');
  await salir(); await seguir();
  await guardar(7);                                                // Acto III, Brais en el armario
  await jugar(desde(41, 46));                                      // la silla, la 112, el álbum, la salida en valor
  await R.run(['ir', 'cpd']); await idle();
  await clearLog();
  await raton('abrir', 'armario_27');
  ok(await logHas('Vacío. Cables, envoltorios de atún, catorce habas en fila y un «Gracias, Tadeo».'), 'el armario vacío: «…catorce habas en fila…»');
  await enFoto('armario_27', 50); await shot('habas-armario'); await seguir();
  const abu = await abuelaEntera();
  ok(!/roscón|termostato|lotería|cesta|habas/i.test(abu), 'la abuela no manda a lo opcional de la Navidad');

  // ====================================================================== el gorro en la Sala y al caer
  step('[N3] El gorro en la Sala (Acto III) y, al caer el Lector Medio, rodando');
  await jugar(desde(46, 49));                                      // el acta, la puerta, el D4
  await rapido(true);
  ok(await G(() => __game.game.room.def.id === 'sala_amazonas'), 'en la Sala Amazonas');
  await enFoto('lector_medio', 80); await shot('lector-gorro-sala'); await seguir();
  await rapido(false);
  const empujon = G(() => __game.doVerb('empujar', 'lector_medio'));
  ok(await until(() => !!__game.getFlag('lector_derribado'), null, 60000), 'el empujón: el Lector Medio, en el suelo');
  await sleep(250); await shot('lector-caido-gorro');
  await terminarTodo(); await empujon.catch(() => {});
  ok(await until(() => { const f = __game.state().finished; return !!(f && f.flags.juego_terminado); }, null, 120000) || await G(() => __game.getFlag('juego_terminado')), 'la partida termina');
  ok(await G(() => { const L = __game.log.map(l => String(l.text)); const i = L.findIndex(t => t.includes('Abrígate tú.')), j = L.findIndex(t => t.includes('¡Me ha contestado el periódico!')); return i >= 0 && j > i; }),
    'la cadena final, intacta («Abrígate tú.» → «¡Me ha contestado el periódico!»)');
  // (las de antes se quedan: «Abrígate tú.» de la cadena, que el narrador repite, y la de Yoli sobre la cuenta que lo comenta)
  const abrigate = await G(() => __game.log.filter(l => /abr[ií]gate/i.test(String(l.text)) && l.who !== 'abuela_remedios' && !String(l.text).includes('«Abrígate tú.»')
    && String(l.text) !== 'Abrígate tú.' && !String(l.text).startsWith('Menos esa cuenta que comenta «abrígate»')).map(l => l.who + ': ' + l.text));
  ok(!abrigate.length, `ninguna línea nueva dice «abrígate»${abrigate.length ? ': ' + abrigate.join(' | ') : ''}`);

  // ====================================================================== partidas viejas
  step('Partidas viejas (juego publicado, tandas 1 y 2): cargan y terminan');
  await partidaVieja(5, 15, DE_T2);
  ok((await flag('pecera_termostato_n')) == null || (await flag('pecera_termostato_n')) === 0, 'Acto II (tanda 2): carga');
  await R.run(['ir', 'pecera']); await idle(); await clearLog();
  await raton('mirar', 'termostato');
  ok(await logHas('Termostato: 15 grados. Pósit: «AHORRO. LO PIDE EL LECTOR MEDIO».'), 'el termostato empieza por su primera línea');
  await R.run(['ir', 'catacumba']); await idle();
  ok(await terminar(17), 'Acto II (tanda 2): termina');
  // Acto II de la tanda 1, con la cadena vieja de Evaristo gastada a medias (el contrato sí, las carpetas no)
  await partidaVieja(6, 16, DE_T1 + ` st.dialogs = st.dialogs || {}; delete st.dialogs['evaristo.E0.3']; delete st.dialogs['evaristo.E0.carpetas']; delete st.dialogs['elegida:evaristo.E0.carpetas']; st.dialogs['evaristo.E0.4'] = true;`);
  await R.run(['ir', 'administracion']); await idle();
  falta = await charla('evaristo_salvedad', [], { cerrar: false });
  op = await opciones();
  ok(op.includes('¿Qué hay en esas carpetas?') && op.includes('¿Ha visto la cesta de este año?') && !op.includes('¿Ha visto mi contrato?') && op.length <= 6,
    `con el contrato ya preguntado (por posición), la cesta sale y las carpetas siguen (${op.join(' | ')})`);
  await salir();
  ok(await terminar(32), 'Acto II (tanda 1): termina');
  // Acto III del juego publicado, con Brais en el armario
  await partidaVieja(7, 17, PUBLICADA);
  ok(await terminar(41), 'Acto III (publicado), con Brais en el armario: termina');

  // ====================================================================== las capturas: la tira de abrigos y las diez salas
  step('Capturas: la tira de abrigos (antes / ahora) y las diez salas con el decorado');
  const tira = await browser.newPage();
  await tira.goto(base + 'tools/serve.mjs');
  await tira.setContent(`<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas>
<script type="module">
  import actors from '${base}content/actors.js';
  import { getFrame } from '${base}engine/sprites.js';
  import { munecoLimpio } from '${base}engine/muneco-limpio.js';
  import { drawText } from '${base}engine/font.js';
  const ANTES = { bruno: { coat: null }, celestino: { coat: null }, yoli_tendencias: { coat: null }, gervasio_acta: { coat: null },
    teodoro_cuerpodoce: { manta: null }, aurora_galerada: { mitones: null, scarf: null }, begona_triplicado: { scarf: null },
    paco_ticket: { sleeves: 'long' }, leoncio_quesitos: { scarf: null }, anselmo_monolito: { scarf: null }, valentin_reticula: { scarf: null },
    mercados_1: { scarf: null }, mercados_2: { scarf: null }, mercados_3: { scarf: null }, maripaz_remitido: {}, inigo_sinergia: {}, pilar_escaleta: {}, ruben: {}, evaristo_salvedad: {} };
  const ids = Object.keys(ANTES), S = 4, CW = 70, CH = 92;
  const W = CW * ids.length, H = CH * 2 + 6;
  const c = document.getElementById('c'); c.width = W * S; c.height = H * S;
  const low = document.createElement('canvas'); low.width = W; low.height = H;
  const g = low.getContext('2d'); g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, W, H);
  ids.forEach((id, i) => {
    const d = actors[id];
    [[munecoLimpio({ ...d.doll, ...ANTES[id] }), 'antes'], [munecoLimpio(d.doll), 'ahora']].forEach(([sp, et], r) => {
      const x0 = i * CW, y0 = r * (CH + 3);
      g.fillStyle = (i + r) % 2 ? '#34344a' : '#3a3a50'; g.fillRect(x0 + 1, y0 + 1, CW - 2, CH - 2);
      [['idle', 'down', 0], ['walk', 'right', 1], ['idle', 'up', 0]].forEach(([an, dir, fr], k) => {
        const { canvas } = getFrame(sp, an, dir, fr);
        g.drawImage(canvas, x0 + 2 + k * 22 - 2, y0 + 4);
      });
      drawText(g, d.name.split(' ')[0], x0 + 3, y0 + 70, d.color || '#fff');
      drawText(g, et, x0 + 3, y0 + 80, r ? '#ffe080' : '#9a98b8', { outline: null });
    });
  });
  const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false; cg.drawImage(low, 0, 0, W * S, H * S);
  window.__done = { W: W * S, H: H * S };
</script></body></html>`);
  await tira.waitForFunction(() => window.__done, null, { timeout: 10000 }).catch(() => {});
  const dn = await tira.evaluate(() => window.__done);
  ok(!!dn, 'la tira de abrigos se dibuja (cada muñeco, de frente, de perfil andando y de espaldas)');
  if (dn) { await tira.setViewportSize({ width: dn.W, height: dn.H }); await tira.screenshot({ path: path.join(shots, 'nav-t3-abrigos.png') }); }
  await tira.close();
  const SALAS = [['vestibulo', 'a1'], ['pecera', 'a1'], ['office', 'a1b'], ['catacumba', 'a1b'], ['pajarera', 'a1'], ['sala_amazonas', 'a1b'],
    ['ecosistema', 'a1b'], ['eventos', 'a1b'], ['administracion', 'a1b'], ['cpd', 'a1b']];
  const tmp = fs.mkdtempSync(path.join(shots, '.nav-t3-'));
  for (const [s, a] of SALAS) {
    const r = spawnSync(process.execPath, [path.join(here, 'sala.mjs'), s, '--actos=' + a, '--out=' + tmp], { cwd: root, encoding: 'utf8', timeout: 300000 });
    const f = path.join(tmp, `${s}-${a}.png`);
    const bien = r.status === 0 && fs.existsSync(f);
    if (bien) fs.copyFileSync(f, path.join(shots, `nav-t3-sala-${s}.png`));
    ok(bien, `${s}: la sala con el decorado (geometría sin errores) → nav-t3-sala-${s}.png${bien ? '' : ' · ' + String(r.stdout || '').split('\n').filter(l => /✗|ERROR/.test(l)).slice(0, 3).join(' | ')}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });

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
