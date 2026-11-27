#!/usr/bin/env node
// NAVIDAD · TANDA 4 («EL EPÍLOGO EN EL MESÓN»; docs/GUION_PROPUESTA_LIMPIO.md: [N14] con [N17], «Final y epílogo»).
//   · El epílogo entero, con el RATÓN (verbo Empujar + clic en el Lector Medio; luego, clic tras clic, del clímax a los
//     créditos y el título): «Sábado, 0:50.», el reservado del Mesón La Bobina (sala `meson`), el menú (con el faldón de
//     Siestatón si Maripaz patrocinó la cena; si no, limpio), el roscón y el haba, los primeros ejemplares, la bufanda
//     del Ibex ANTES de la llamada, Íñigo y la foto de 1998, Maripaz, Evaristo, Pilar con las croquetas, Ramírez en la
//     silla de Bruno con el jamón, la plaza 1 (la hoja del fax), Yoli, la abuela.
//   · La CADENA FINAL, carácter a carácter contra la copia limpia: todas las líneas del epílogo, en orden y sin nada
//     entre medias; «Abrígate tú.» → «¡Me ha contestado el periódico!» → tarjeta FE DE ERRATAS (sus seis líneas) →
//     créditos (los de la copia limpia, uno a uno). Nadie salvo la abuela dice «abrígate».
//   · Variantes de opcionales (patrocinio, Reyes para Brais, cuadernillo, ganador de Discover…): el epílogo es el mismo.
//   · Partidas viejas (juego publicado y tandas 1-3) guardadas en el Acto III y justo antes del clímax cargan y terminan
//     en el mesón; una guardada a mitad del epílogo viejo (en el Vestíbulo al amanecer) o del nuevo (en el mesón) vuelve
//     a ver el epílogo entero (`migrarPartida`, meson.js `onEnter`).
//   node tools/test-nav-t4.mjs        (capturas en tools/shots/nav-t4-*.png)
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';
import { STEPS, TODOS } from './walk-data.mjs';
import { PENDIENTE_NAVIDAD } from './audit-guion3.mjs';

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
/** Espera POR ESTADO (nunca por tiempo fijo): hasta que `fn` sea cierto, con tope. */
const until = async (fn, arg, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn, arg)) return true; await sleep(40); } return false; };
const idle = () => G(() => __game.waitIdle());
const flag = (k) => G(k => __game.getFlag(k), k);
const rapido = (on) => G(on => __game.skipText(on), on);
const shot = (n) => page.screenshot({ path: path.join(shots, `nav-t4-${n}.png`) });
const fin = () => G(() => __game.state().finished);

// ------------------------------------------------------------------ la copia limpia: el epílogo, la tarjeta y los créditos
const LIMPIO = fs.readFileSync(path.join(root, 'docs', 'GUION_PROPUESTA_LIMPIO.md'), 'utf8').split('\n');
const tramo = (desde, hasta) => { const a = LIMPIO.findIndex(l => l.startsWith(desde)); const b = LIMPIO.findIndex((l, i) => i > a && l.startsWith(hasta)); return LIMPIO.slice(a, b); };
const hablado = (l) => { const m = /^\*\*([A-ZÁÉÍÓÚÑ ()a-záéíóúñ]+):\*\* (.*)$/.exec(l.trim()); return m ? { quien: m[1], texto: m[2] } : null; };
const EPILOGO = tramo('## Final y epílogo', '### La tarjeta').map(hablado).filter(Boolean);
const TARJETA = tramo('### La tarjeta', '### Créditos').map(hablado).filter(Boolean).map(x => x.texto);
const CREDITOS = tramo('### Créditos', '## Apéndice').map(hablado).filter(x => x && x.quien === 'CRÉDITOS').flatMap(x => x.texto.split(' // '));
/** ¿La línea del juego es la de la copia limpia? (la de Yoli lleva el asunto ganador de Discover entre llaves) */
const casa = (g, j) => {
  if (!/\{[^}]*\}/.test(g)) return g === j;
  const [a, b] = g.split(/\{[^}]*\}/);
  return j.startsWith(a) && j.endsWith(b) && j.length > a.length + b.length;
};
const QUIEN = { NARRADOR: null, BRUNO: 'bruno', CELESTINO: 'celestino', 'ÍÑIGO': 'inigo_sinergia', MARIPAZ: 'maripaz_remitido', EVARISTO: 'evaristo_salvedad',
  PILAR: 'pilar_escaleta', 'RAMÍREZ': 'ramirez', YOLI: 'yoli_tendencias', ABUELA: 'abuela_remedios', 'ABUELA (en el móvil)': 'abuela_remedios' };
/** El epílogo del registro: desde «Sábado, 0:50.» hasta la tarjeta, sin avisos (planos detalle). */
const epilogoJugado = () => G(() => {
  const L = __game.log, i = L.findIndex(l => l.text === 'Sábado, 0:50.');
  if (i < 0) return null;
  const j = L.findIndex((l, k) => k > i && l.who === 'tarjeta');
  return { lineas: L.slice(i, j < 0 ? L.length : j).filter(l => l.who !== 'aviso').map(l => ({ who: l.who, text: String(l.text) })),
    tarjeta: j < 0 ? null : String(L[j].text), tras: j < 0 ? [] : L.slice(j + 1).map(l => l.who + ': ' + l.text) };
});
/** Compara el epílogo jugado con la copia limpia, carácter a carácter y en orden; devuelve las diferencias. */
async function cadena(etq) {
  const E = await epilogoJugado();
  const mal = [];
  if (!E) return ['no sale «Sábado, 0:50.»'];
  const n = Math.max(EPILOGO.length, E.lineas.length);
  for (let k = 0; k < n; k++) {
    const g = EPILOGO[k], j = E.lineas[k];
    if (!g || !j) { mal.push(`#${k}: ${g ? 'falta «' + g.texto + '»' : 'sobra «' + j.text + '» (' + j.who + ')'}`); continue; }
    if (!casa(g.texto, j.text)) mal.push(`#${k}: «${j.text}» ≠ «${g.texto}»`);
    else if (g.quien in QUIEN && QUIEN[g.quien] && j.who !== QUIEN[g.quien]) mal.push(`#${k}: «${j.text}» la dice ${j.who}, no ${g.quien}`);
  }
  const tj = E.tarjeta ? E.tarjeta.split(' / ').filter(Boolean) : null;
  if (!tj || tj[0] !== 'FE DE ERRATAS' || tj.slice(1).join('|') !== TARJETA.join('|')) mal.push(`la tarjeta: ${E.tarjeta}`);
  if (E.tras.length) mal.push(`algo tras la tarjeta: ${E.tras.slice(0, 3).join(' | ')}`);
  ok(!mal.length, `${etq}: el epílogo, la cadena final y la tarjeta, literales y en orden (${E.lineas.length} líneas)${mal.length ? ' · ' + mal.slice(0, 4).join(' · ') : ''}`);
  return mal;
}

// ------------------------------------------------------------------ partidas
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
const desde = (a, b) => CANON.slice(CANON.indexOf(a), b == null ? undefined : CANON.indexOf(b));
const guardar = (slot) => G(s => __game.save(s), slot);
/** Carga por estado: si hay una partida acabando (créditos), primero espera al título. */
const cargar = async (slot) => { await until(() => __game.state().mode !== 'ending' && !__game.game.card, null, 60000); await G(s => { __game.game.finished = null; return __game.load(s); }, slot); await idle(); };
async function partidaVieja(slot, nuevaSlot, cambio) {
  await G(([s, n, c]) => {
    const k = __game.game.slotKey(s), d = JSON.parse(localStorage.getItem(k));
    new Function('st', c)(d.state);
    localStorage.setItem(__game.game.slotKey(n), JSON.stringify(d));
  }, [slot, nuevaSlot, cambio]);
  await cargar(nuevaSlot);
}
// las partidas de antes (como test-nav-t3): la de la tanda 3 es la de hoy (esta tanda no añade flags ni opciones); la de
// la tanda 2, sin lo de la 3; la de la tanda 1, sin lo de la 2; la del juego publicado, sin lo de la 1
const DE_T3 = '';
const DE_T2 = `delete st.flags.pecera_termostato_n;
  if (st.dialogs) for (const k of Object.keys(st.dialogs)) if (/(custodia\\.CU0\\.loteria|paco\\.P\\.(automatica|cena)|ruben\\.R0\\.habas|evaristo\\.E0\\.(cesta|antes))$/.test(k)) delete st.dialogs[k];`;
const DE_T1 = DE_T2 + ` for (const k of ['cena_patrocinada', 'movil_cena_n', 'pecera_reyes_brais', 'vestibulo_regalos_n', 'pecera_ordenador_n']) delete st.flags[k];
  st.flags.movil_leidos = (st.flags.movil_leidos || 0) & ~((1 << 7) | (1 << 12));`;
const PUBLICADA = DE_T1 + ` for (const k of Object.keys(st.flags)) if (/^catacumba_(presentado|corta_tu|monton|monton_no|monton_begona|cuadernillo|tecla2|monton_n)$/.test(k)) delete st.flags[k];
  if (Number(st.flags.tadeo_rv_n) > 2) st.flags.tadeo_rv_n = 2;`;
// guardada a mitad del epílogo VIEJO (en el Vestíbulo, al amanecer, con el cuadro tachado y el fardo en el mostrador)
const EPILOGO_VIEJO = `st.room = 'vestibulo'; st.flags.lector_derribado = true; st.objects = st.objects || {};
  st.objects['vestibulo.puerta_calle'] = { state: 'amanecer' }; st.objects['vestibulo.cuadro_plazas'] = { state: 'tachado' };
  st.objects['vestibulo.fardo_periodicos'] = { visible: true };
  st.actors.bruno.room = 'vestibulo'; st.actors.bruno.x = 112; st.actors.bruno.y = 124; st.actors.bruno.variante = 'con_bufanda';
  st.actors.celestino = { ...(st.actors.celestino || {}), room: 'vestibulo', x: 170, y: 97, dir: 'down', visible: true, variante: 'sin_bufanda' };`;
async function terminar(desdeN) {
  let terminada = true;
  try { if (desdeN != null) await jugar(desde(desdeN)); } catch (e) { terminada = false; console.log('    ' + (e instanceof StepFail ? e.message : e)); }
  if (desdeN == null) await until(() => { const f = __game.state().finished; return !!(f && f.flags.juego_terminado); }, null, 60000);
  await until(() => __game.state().mode === 'title', null, 60000);
  return terminada && !!((await fin()) && (await fin()).flags.juego_terminado);
}

/** El epílogo con el RATÓN, a velocidad normal: un clic tras otro en la sala (cada clic termina el globo, el plano o la
 *  tarjeta que haya), hasta el título. Captura cada momento por ESTADO (lo que se está diciendo o el plano abierto). */
async function epilogoConRaton(marcas, { hasta = null } = {}) {
  const vistas = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 360000) {
    const st = await G(() => { const s = __game.state(); return { mode: s.mode, speaking: (s.speaking || []).map(x => x.text), detalle: s.detalle && s.detalle.titulo, det: !!s.detalle,
      card: !!__game.game.card, ending: !!__game.game.ending, fin: !!(s.finished && s.finished.flags && s.finished.flags.juego_terminado), log: __game.log.map(l => String(l.text)) }; });
    for (const [n, cond] of marcas) {
      if (vistas.has(n) || !cond(st)) continue;
      vistas.add(n);
      await sleep(n === 'creditos' ? 2500 : 420);                     // (el globo o el plano, ya pintados)
      await shot(n);
    }
    if (hasta && hasta(st)) return vistas;
    if (st.mode === 'title' && st.fin) return vistas;
    await page.mouse.click(480, 260);
    await sleep(st.card || st.ending ? 400 : 160);
  }
  return vistas;
}

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();

  // ====================================================================== la copia limpia y la auditoría
  step('[N14] [N17] La copia limpia del epílogo; la lista de pendientes de Navidad, vacía');
  ok(EPILOGO.length >= 45 && EPILOGO[0].texto === 'Sábado, 0:50.' && EPILOGO[EPILOGO.length - 1].texto === '...¡Ay! ¡Me ha contestado el periódico!',
    `la copia limpia: ${EPILOGO.length} líneas del epílogo, de «Sábado, 0:50.» a «¡Me ha contestado el periódico!»`);
  ok(TARJETA.length === 6 && CREDITOS.length >= 30, `la tarjeta (${TARJETA.length} líneas) y los créditos (${CREDITOS.length} renglones)`);
  ok(PENDIENTE_NAVIDAD.length === 0, `PENDIENTE_NAVIDAD vacía (${PENDIENTE_NAVIDAD.length})`);
  const fuera = EPILOGO.filter(x => /abr[ií]gate/i.test(x.texto) && !['ABUELA', 'ABUELA (en el móvil)'].includes(x.quien));
  ok(fuera.every(x => ['Menos esa cuenta que comenta «abrígate» en todo...', 'Bruno Pellejo ha respondido: «Abrígate tú.»'].includes(x.texto)),
    'en la copia limpia, «abrígate» solo lo dicen la abuela, la cadena (narrador) y Yoli citando la cuenta');
  // los créditos del juego, renglón a renglón (sin los huecos)
  const cred = await G(async (u) => { const m = await import(u); return m.creditosFinales({}).map(c => typeof c === 'string' ? c : c.text).filter(Boolean); }, base + 'content/escenas/final.js');
  ok(cred.join('|') === CREDITOS.join('|'), `los créditos, los de la copia limpia uno a uno${cred.join('|') === CREDITOS.join('|') ? '' : ' · juego: ' + cred.filter((c, i) => c !== CREDITOS[i]).slice(0, 3).join(' | ')}`);

  // ====================================================================== partida canónica hasta el D4
  step('Partida canónica (rápido) hasta el D4 ganado; puntos de guardado en el Acto III y antes del clímax');
  await G(() => __game.newGame()); await idle();
  await jugar(desde(1, 23));                                            // Acto II, tras la R-3 (paso 21): el CMS, vivo; Yoli y Leoncio atienden
  // ====================================================================== dudas de la tanda 3: Bruno no tapa los roscones
  step('[N2] (Acto II, con el CMS vivo) Al hablar con Yoli y con Leoncio, Bruno no tapa el roscón de la guardia ni el de Infografía');
  await guardar(6);
  await R.run(['ir', 'pecera']); await idle();
  for (const [quien, roscon, nombre] of [['yoli_tendencias', 'roscon_guardia', 'yoli-roscon'], ['leoncio_quesitos', 'roscon_infografia', 'leoncio-roscon']]) {
    await rapido(true);
    await G(async (q) => { const g = __game.game, o = g.actors[q]; g.camFollow = null; g.camTarget = null; g.camX = Math.max(0, Math.min(g.room.width - 320, Math.round(o.x - 170))); }, quien);
    { const c = await G(() => __game.verbPos('hablar')); await page.mouse.click(c.x, c.y); await sleep(60);
      const p = await G(q => __game.screenPos(q), quien); await page.mouse.click(p.x, p.y); }
    ok(await until(() => !!__game.currentDialogOptions(), null, 20000), `${quien}: el árbol, con el ratón`);
    const tapa = await G(([q, r]) => { const g = __game.game, b = g.actorBox(g.player), o = g.roomObjects().find(o => o.id === r);
      return b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y; }, [quien, roscon]);
    ok(!tapa, `hablando con ${quien}, Bruno no tapa «${roscon}»`);
    await G(() => { const g = __game.game; g.camFollow = null; }); await sleep(250);
    await shot(nombre);
    await G(() => { const o = __game.currentDialogOptions() || []; if (o.length) __game.chooseDialog(o.length - 1); }); await idle();
    await G(() => { __game.game.camFollow = __game.game.G.player; });
  }
  await cargar(6);
  await jugar(desde(23, 42));
  await guardar(7);                                                     // Acto III, Brais en el armario (tras el paso 41)
  await jugar(desde(42, 49));
  await guardar(8);                                                     // justo antes del clímax: D4 ganado
  ok(await flag('duelo_inigo_ganado') && !(await flag('lector_derribado')), 'D4 ganado; el Lector Medio, en pie');

  // ====================================================================== el mesón vacío
  step('El mesón, vacío (la sala nueva, sin reparto)');
  await G(async () => {
    const g = __game.game;
    await g.runScript(async () => { await g.enterRoom('meson', null, { restore: true }); }, { label: 'mesón vacío' });
    for (const a of Object.values(g.actors)) if (a.room === 'meson') a.visible = false;
    g.player.room = 'nada';
  });
  await sleep(500);
  ok(await G(() => __game.game.room.def.id === 'meson' && !__game.game.cutscene), 'la vista previa del mesón no lanza el epílogo (partida sin clímax)');
  await shot('meson-vacio');
  ok(await G(() => { const g = __game.game; return g.room.def.objects.every(o => o.hotspot === false) && !g.room.def.objects.some(o => o.exit); }),
    'el mesón no tiene salidas ni nada que tocar (solo de escena)');
  await cargar(8);

  // ====================================================================== el epílogo entero, con el ratón (con patrocinio)
  step('[N14] El clímax y el epílogo con el RATÓN, a velocidad normal (con la cena patrocinada)');
  await G(() => __game.setFlag('cena_patrocinada', true));
  await G(() => __game.clearLog());
  await rapido(false);
  // Empujar + clic en el Lector Medio
  { const c = await G(() => __game.verbPos('empujar')); await page.mouse.click(c.x, c.y); await sleep(60);
    const p = await G(() => __game.screenPos('lector_medio')); await page.mouse.click(p.x, p.y); }
  ok(await until(() => !!__game.getFlag('lector_derribado'), null, 60000), 'Empujar el Lector Medio con el ratón: cae');
  const habla = (t) => (s) => s.speaking.some(x => x.includes(t));
  const MARCAS = [
    ['gorro-rodado', habla('A mí lo que me interesa es la economía.')],
    ['rotulo', habla('Sábado, 0:50.')],
    ['menu-faldon', (s) => s.detalle === 'MENÚ'],
    ['haba', (s) => s.det && !s.detalle && s.log.includes('Plano detalle: MENÚ') && !s.log.includes('Este año no ha salido el haba.')],
    ['roscon-cortado', habla('Este año no ha salido el haba.')],
    ['primeros-ejemplares', habla('¡Primeros ejemplares!')],
    ['pagina7', (s) => s.detalle === 'PÁGINA 7'],
    ['bufanda', habla('¡Y entra el consultor por la banda!')],
    ['foto-98', habla('¡Sales en la foto!')],
    ['me-la-quedo', habla('...Me la quedo.')],
    ['suerte', habla('Suerte, Bruno.')],
    ['maripaz', habla('De cartulina.')],
    ['evaristo', habla('sin adjunto')],
    ['pilar-croquetas', habla('a las 21:30 estaban todas.')],
    ['ramirez', habla('¿Me he perdido algo?')],
    ['plaza1', habla('QUE NADIE ME DESEE NADA.')],
    ['ramirez-silla', habla('No tengo coche.')],
    ['yoli', habla('Una. Pero se lo lee TODO.')],
    ['abuela', habla('Que nunca contestas.')],
    ['abrigate-tu', habla('ha respondido: «Abrígate tú.»')],
    ['contestado', habla('¡Me ha contestado el periódico!')],
    ['fe-de-erratas', (s) => s.card],
    ['creditos', (s) => s.mode === 'ending'],
  ];
  const vistas = await epilogoConRaton(MARCAS);
  const faltanM = MARCAS.map(m => m[0]).filter(n => !vistas.has(n));
  ok(!faltanM.length, `cada momento del epílogo, a la vista y capturado (${vistas.size}/${MARCAS.length})${faltanM.length ? ' · faltan: ' + faltanM.join(', ') : ''}`);
  ok(await G(() => __game.state().mode === 'title' && !!(__game.state().finished && __game.state().finished.flags.juego_terminado)), 'tras los créditos, el título; la partida, terminada');
  ok(await G(() => __game.state().finished.room === 'meson'), 'el epílogo es en el mesón');
  await cadena('con el ratón y patrocinio');
  const abrigate = await G(() => __game.log.filter(l => /abr[ií]gate/i.test(String(l.text)) && l.who !== 'abuela_remedios' && l.who !== 'tarjeta'
    && String(l.text) !== 'Bruno Pellejo ha respondido: «Abrígate tú.»' && String(l.text) !== 'Menos esa cuenta que comenta «abrígate» en todo...').map(l => l.who + ': ' + l.text));
  ok(!abrigate.length, `nadie salvo la abuela dice «abrígate» (clímax y epílogo)${abrigate.length ? ': ' + abrigate.join(' | ') : ''}`);
  const orden = await G(() => { const L = __game.log.map(l => String(l.text)); const f = (t) => L.findIndex(x => x.includes(t));
    return [f('Ya te ve hasta el torno.'), f('¡Y entra el consultor'), f('¿Has comido?')]; });
  ok(orden[0] >= 0 && orden[0] < orden[1] && orden[1] < orden[2], '[N17] la bufanda del Ibex, antes de Íñigo y de la llamada (no tras «¡Me ha contestado el periódico!»)');
  const ultimo = await G(() => { const L = __game.log.filter(l => l.who !== 'aviso'); const i = L.findIndex(l => l.who === 'tarjeta'); return [String(L[i - 2].text), String(L[i - 1].text)]; });
  ok(ultimo[0] === 'Bruno Pellejo ha respondido: «Abrígate tú.»' && ultimo[1] === '...¡Ay! ¡Me ha contestado el periódico!',
    '«Abrígate tú.» → «¡Me ha contestado el periódico!» → tarjeta, sin nada entre medias');
  const fsta = await fin();
  ok(fsta.objects['meson.roscon_cena'] && fsta.objects['meson.roscon_cena'].state === 'cortado', 'el roscón, cortado (con un trozo menos)');
  ok(fsta.objects['meson.foto_1998'] && fsta.objects['meson.foto_1998'].visible === false, 'la foto de 1998, descolgada (se la ha llevado Íñigo)');
  ok(fsta.objects['meson.jamon_ramirez'] && fsta.objects['meson.jamon_ramirez'].state === 'cabecera' && fsta.objects['meson.croquetas'].visible === true,
    'el jamón, junto a Ramírez en la cabecera; las croquetas, en la mesa');
  ok(fsta.actors.ramirez && fsta.actors.ramirez.room === 'meson' && fsta.actors.ramirez.pose === 'sentado' && Math.abs(fsta.actors.ramirez.x - 254) < 3,
    'Ramírez, sentado en la silla de Bruno');
  ok(fsta.actors.bruno.variante === 'con_bufanda' && fsta.actors.celestino.variante === 'sin_bufanda', 'la bufanda del Ibex, en Bruno; Celestino, sin ella');

  // ====================================================================== el menú sin patrocinio (y el faldón, por píxeles)
  step('[N4] [N14] El menú: con el faldón de Siestatón si Maripaz patrocinó la cena; si no, limpio');
  const faldonVisible = () => G(() => {
    const D = __game.game.detalle; if (!D) return null;
    const c = document.querySelector('canvas'), g = c.getContext('2d'), k = c.width / 320;
    const d = g.getImageData(Math.round(D.x * k), Math.round((D.y + D.h - 26) * k), Math.round(D.w * k), Math.round(20 * k)).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && Math.abs(d[i + 1] - 122) < 20 && Math.abs(d[i + 2] - 82) < 20) n++;
    return n;
  });
  for (const patro of [true, false]) {
    await cargar(8);
    await G(p => __game.setFlag('cena_patrocinada', p), patro);
    await G(() => __game.clearLog());
    await rapido(false);
    G(() => { __game.game.runScript(api => api.scene('final'), { label: 'final (test-nav-t4)' }); });
    ok(await until(() => !!__game.game.detalle && __game.game.detalle.titulo === 'MENÚ', null, 30000), `${patro ? 'con' : 'sin'} patrocinio: el plano del menú`);
    await until(() => !!__game.game.detalle && __game.game.time - __game.game.detalle.t0 > 400, null, 3000);
    const n = await faldonVisible();
    ok(patro ? n > 200 : n === 0, `${patro ? 'con patrocinio, el faldón de Siestatón' : 'sin patrocinio, el menú limpio'} (${n} píxeles naranjas)`);
    if (!patro) await shot('menu-limpio');
    await rapido(true);
    ok(await until(() => { const f = __game.state().finished; return __game.state().mode === 'title' && !!(f && f.flags.juego_terminado); }, null, 60000), `${patro ? 'con' : 'sin'} patrocinio: termina`);
  }

  // ====================================================================== variantes de opcionales (rápido)
  step('Variantes de opcionales: el epílogo es el mismo y termina');
  const VARIANTES = [
    ['nada opcional', { cena_patrocinada: false, pecera_reyes_brais: false, catacumba_cuadernillo: false }],
    ['todo: patrocinio, Reyes para Brais, cuadernillo', { cena_patrocinada: true, pecera_reyes_brais: true, catacumba_cuadernillo: true, pecera_termostato_n: 3, rep_15: true }],
    ['sin ganador de Discover', { discover_ganador: '', cena_patrocinada: true }],
    ['ganador «euribor»', { discover_ganador: 'euribor', pecera_reyes_brais: true }],
  ];
  for (const [etq, fl] of VARIANTES) {
    await cargar(8);
    await G(fl => { for (const [k, v] of Object.entries(fl)) __game.setFlag(k, v); }, fl);
    await G(() => __game.clearLog());
    await rapido(true);
    await R.run(['verbo', 'empujar', 'lector_medio']); await idle();
    ok(await terminar(null), `${etq}: termina`);
    await cadena(etq);
  }

  // ====================================================================== partidas viejas
  step('Partidas viejas (juego publicado y tandas 1-3), en el Acto III y justo antes del clímax: cargan y terminan en el mesón');
  for (const [etq, cambio] of [['publicada', PUBLICADA], ['tanda 1', DE_T1], ['tanda 2', DE_T2], ['tanda 3', DE_T3]]) {
    await partidaVieja(8, 18, cambio);
    await G(() => __game.clearLog());
    ok(await terminar(49) && (await fin()).room === 'meson', `antes del clímax (${etq}): termina en el mesón`);
    await cadena(`antes del clímax (${etq})`);
  }
  for (const [etq, cambio] of [['publicada', PUBLICADA], ['tanda 3', DE_T3]]) {
    await partidaVieja(7, 17, cambio);
    await G(() => __game.clearLog());
    ok(await terminar(42) && (await fin()).room === 'meson', `Acto III (${etq}), Brais en el armario: termina en el mesón`);
  }
  // guardada a mitad del epílogo viejo (Vestíbulo al amanecer): vuelve a ver el epílogo entero, en el mesón
  await G(() => __game.clearLog());
  await partidaVieja(8, 19, EPILOGO_VIEJO);
  ok(await terminar(null), 'a mitad del epílogo viejo (Vestíbulo, 6:00): carga y termina');
  ok((await fin()).room === 'meson' && (await fin()).objects['vestibulo.puerta_calle'].state === 'noche' && (await fin()).objects['vestibulo.cuadro_plazas'].state === 'normal',
    '…en el mesón; el Vestíbulo, sin amanecer ni cuadro tachado (migrarPartida)');
  await cadena('a mitad del epílogo viejo');
  { const v = (await fin()).actors.bruno.variante, i = await G(() => __game.log.findIndex(l => String(l.text).endsWith('Ya te ve hasta el torno.')));
    ok(v === 'con_bufanda' && i >= 0, `…y la bufanda se la vuelve a dar Celestino (empieza sin ella) (${v}, ${i})`); }
  // guardada a mitad del epílogo NUEVO (el autoguardado al entrar en el mesón)
  await cargar(8);
  await G(() => __game.clearLog());
  await rapido(false);
  const p = G(() => __game.doVerb('empujar', 'lector_medio'));
  ok(await until(() => __game.game.room && __game.game.room.def.id === 'meson' && __game.log.some(l => l.text === 'Este año no ha salido el haba.'), null, 120000), 'el epílogo empieza en el mesón');
  await G(() => __game.save(20));
  await rapido(true); await p.catch(() => {});
  await until(() => __game.state().mode === 'title', null, 30000);
  await G(() => __game.clearLog());
  await cargar(20);
  ok(await terminar(null), 'guardada a mitad del epílogo nuevo (en el mesón): carga, vuelve a verlo entero y termina');
  await cadena('a mitad del epílogo nuevo');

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
