#!/usr/bin/env node
// SIMPLIFICACIÓN DE LOS ACTOS II-III (docs/informes/simplificacion/PROPUESTA_SIMPLIFICACION.md, opciones A-D):
//   · A · el HUECO sin la reunión: Maripaz atiende en el planillo con la reunión en marcha (Mercados y Gervasio en la
//     mesa); si gana el D1 antes de la estampida, sigue en la Sala hasta que la reunión se acaba y Bruno sale; el
//     atasco va igual (sin «Y estoy sentada en el planillo…»); luego, en Comercial. El remate nuevo de Maripaz.
//   · B · el alta de Brais la cierra Eutimio con una foto del álbum (ticket nº 1, «Falta: foto»); el álbum vuelve.
//   · C · el D4 aguanta cuatro fallos: con cinco réplicas justas se gana siempre, empiece por donde empiece el mazo.
//   · D2 · 3 de 4 (la R03 del café): sin una de las tres de siempre, se gana igual.
//   · Avisos: antes del duelo (D1) y en la puerta de la Sala (D4), cuántas réplicas faltan y dónde; «Luego vuelvo.» no
//     cuesta nada; «Contestar igual.» sigue; las que faltan quedan apuntadas en la libreta; la abuela usa la misma cuenta.
//   · D · los opcionales siguen funcionando: la reunión con la estampida y el atasco, el kanban (SALIDA EN VALOR) con
//     Brais ya libre, y enseñarle el álbum a Anselmo (sus cinco líneas; el álbum no se lo queda).
//   · [S2] (VEREDICTO_JUEZ.md): la silla 112 y Pilar; la puerta de la Sala con/sin Brais encontrado; el ordenador de
//     Gervasio en el Acto III; el objetivo del CMS desde `maripaz_pide_web`; Brais en la ventana (R13, R15) y el kanban;
//     las opciones de la baja de Anselmo, solo con Brais libre; el correo de Evaristo en el primer remate del D4.
//   · [S3] (retoques del autor): los trozos de la R07 (su propio ataque, ya no empieza como la R03); con Brais en la
//     ventana, R13 y R15 vuelven a contar como aprendibles y su nota dice «Redacción: a Brais, …» (aviso, libreta,
//     abuela); Dar el álbum a Anselmo con Brais en el armario: la de por defecto y nada más.
//   · Partidas viejas: a mitad del Acto III con el álbum ya en manos de Anselmo y Brais en el armario: al cargar, el
//     álbum vuelve a la mano y la partida se termina.
//   node tools/test-simplificacion.mjs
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
const flag = (k) => G(k => __game.getFlag(k), k);
const setFlag = (k, v) => G(([k, v]) => __game.setFlag(k, v), [k, v]);
const tiene = (i) => G(i => __game.state().inventory.includes(i), i);
const logHas = (t) => G(t => __game.log.some(l => String(l.text).includes(t)), t);
const logDe = (who, t) => G(([w, t]) => __game.log.some(l => l.who === w && String(l.text).includes(t)), [who, t]);
const logIdx = (t) => G(t => __game.log.findIndex(l => String(l.text).includes(t)), t);
const clearLog = () => G(() => __game.clearLog());
const opciones = () => G(() => __game.currentDialogOptions() || []);
const aqui = (id) => G(id => { const a = __game.game.actors[id]; return !!(a && __game.game.room && a.room === __game.game.room.def.id); }, id);
const sala = () => G(() => __game.state().room);
const shot = (n) => page.screenshot({ path: path.join(shots, `simplificacion-${n}.png`) });
const guardar = (slot) => G(s => __game.save(s), slot);
const cargar = async (slot) => { await G(s => __game.load(s), slot); await idle(); };
async function nueva() { await G(() => __game.skipText(true)); await G(() => __game.newGame()); await idle(); }
/** Juega los pasos `ns` (números de walk-data, canónicos u opcionales). */
async function jugar(ns) {
  for (const n of ns) {
    const s = paso(n);
    for (const a of s.acc) await R.run(a);
    await idle();
    await R.check(s.esp);
  }
}
const hasta = (n) => STEPS.filter(s => s.n > 1 && STEPS.indexOf(s) <= STEPS.findIndex(x => x.n === n)).map(s => s.n);
const despues = (a, b) => STEPS.filter(s => STEPS.indexOf(s) > STEPS.findIndex(x => x.n === a) && STEPS.indexOf(s) <= STEPS.findIndex(x => x.n === b)).map(s => s.n);
async function abuela() {
  return G(async () => {
    __game.clearLog(); __game.skipText(true);
    await __game.scene('pistas');
    return { abuela: __game.log.filter(l => l.who === 'abuela_remedios').map(l => String(l.text)), bruno: __game.log.filter(l => l.who === 'bruno').map(l => String(l.text)),
      obj: __game.game.state.flags.abuela_obj, nivel: __game.game.state.flags.abuela_nivel };
  });
}
const REPS = Array.from({ length: 16 }, (_, i) => 'rep_' + String(i + 1).padStart(2, '0'));
/** Juega el duelo abierto: réplica buena si Bruno la sabe; si no, la floja (fallo). Remates: el objeto. */
async function jugarDuelo(objetos) {
  let fin = 0;
  for (let k = 0; k < 120; k++) {
    await idle();
    const st = await G(() => __game.state());
    if (!st.duel) return st.lastDuel;
    if (st.duel.phase === 'aviso' && st.dialog) { await G(() => __game.chooseDialog(0)); continue; }
    if (st.duel.phase === 'reply' && st.dialog) {
      const i = st.duel.correctIndex >= 0 ? st.duel.correctIndex : st.duel.weakIndex;
      await G(i => __game.chooseDialog(i), i); continue;
    }
    if (st.duel.phase === 'finisher' && st.dialog) {
      await R.chooseByText('[Usar objeto]');
      await G(id => __game.chooseItem(id), objetos[fin++]); continue;
    }
    await new Promise(r => setTimeout(r, 30));
  }
  return null;
}

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game && __game.state().mode === 'title');
  await R.startDismisser();

  // ====================================================================== datos
  step('Datos: los mazos, los fallos permitidos y la cuenta «seguro»');
  {
    const D = await G(() => { const o = __game.game.content.duels.opponents; return { opponents: { teodoro: o.teodoro, inigo: o.inigo, maripaz: o.maripaz } }; });
    ok(JSON.stringify(D.opponents.teodoro.deck) === JSON.stringify(['R06', 'R02', 'R09', 'R03']) && D.opponents.teodoro.attackText.R03 === 'ESTO LO NECESITABA PARA AYER.',
      'D2: cuatro ataques (la R03 al final, «ESTO LO NECESITABA PARA AYER.»), remate a 3: gana con 3 de 4');
    ok(D.opponents.inigo.maxMisses === 4 && D.opponents.inigo.enCopia.length === 4 && D.opponents.inigo.enCopia.includes('Mercados'), 'D4: aguanta cuatro fallos; «Mercados» entra en copia como cuarto escalón');
    ok(D.opponents.maripaz.finishers[0].text === '¿Y si suelto la página y se queda en blanco? Un blanco no lo cobro.', 'D1: el remate nuevo de Maripaz (no quiere un blanco que no puede cobrar)');
    ok('Ayer fue cuando empezaste la frase.'.length <= 38, 'la R03 cabe en una línea del fax (≤ 38)');
    // [S3] 8a: los trozos de la R07 son su propio ataque troceado; ya no empieza como la R03
    const g3 = await G(() => { const o = __game.game.content.duels.opponents.gervasio; return { at: o.attackText, tz: o.aTiempo.trozos }; });
    ok(JSON.stringify(g3.tz.R07) === JSON.stringify(['Esto ya se...', 'se habló. Me consta...', 'Lo hablamos.']), `D3: los trozos de la R07 (${JSON.stringify(g3.tz.R07)})`);
    ok(g3.at.R07.startsWith(g3.tz.R07[0]) && !g3.tz.R07.some(t => /necesitaba|para cuando/.test(t)) && !g3.tz.R03[0].startsWith(g3.tz.R07[0].replace(/\.+$/, '')),
      'D3: la R07 empieza como su ataque («Esto ya se...»), no como la R03 («…se necesitaba para...»)');
    const pj = fs.readFileSync(path.join(root, 'content/rooms/pajarera.js'), 'utf8');
    ok(!pj.includes('El R07 empieza como el R03'), 'fuera el comentario del parecido intencionado');
  }

  // ====================================================================== A · el hueco con la reunión en marcha
  step('A · Maripaz atiende en el planillo con la reunión en marcha; se queda en la Sala; la estampida y el atasco, después');
  await nueva();
  await clearLog();
  await jugar(hasta(16));
  ok(await logDe('aurora_galerada', 'La tiene Maripaz, de Comercial.') && await logDe('aurora_galerada', 'Está en la Sala Amazonas, sentada en el planillo.'),
    'Aurora, con el café: quién tiene la página y dónde (líneas nuevas)');
  ok(!(await logHas('Eso se decide en la Sala Amazonas.')) && !(await logHas('cuando alguien pregunta por el punto que nadie toca')), 'fuera «Eso se decide en la Sala Amazonas.» y «…el punto que nadie toca.»');
  await jugar([17, 18, 20, 21, 23, 24, 25]);
  // la abuela, con la web viva y sin reunión, ya habla del hueco (no de la reunión)
  await R.travel('sala_amazonas');
  {
    const a = await abuela();
    ok(a.obj === 'hueco', `la abuela, en la Sala con la web viva: el hueco, no la reunión (objetivo ${a.obj})`);
  }
  ok(!(await flag('reunion_terminada')) && await aqui('mercados_1') && await aqui('gervasio_acta') && await aqui('maripaz_remitido'), 'la reunión sigue: Mercados, Gervasio y Maripaz en la Sala');
  await clearLog();
  await R.run(['verbo', 'hablar', 'maripaz_remitido']);
  ok(!(await logHas('Ahora no. Le estoy vendiendo el orden del día a Mercados.')), 'Maripaz ya no dice «Ahora no…» (pasa a murmullo)');
  ok((await flag('maripaz_popup_n')) === 1, 'el pop-up de Maripaz sale ya la primera vez, con la reunión en marcha');
  const mur = await G(() => { const d = __game.game.content.rooms.sala_amazonas.actors.find(a => a.id === 'maripaz_remitido'); return d.murmurs({ flag: (k) => __game.getFlag(k) }); });
  ok(mur.includes('Ahora no. Le estoy vendiendo el orden del día a Mercados.'), 'su «Ahora no…» es ahora un murmullo, mientras dura la reunión');
  await R.run(['opcion', 'Siestatón no ha confirmado la página 7.']);
  await shot('d1-con-reunion');
  await R.playDuel(['R08', 'R04', 'R11', { objeto: 'ficha_pagina_7' }]);
  await idle();
  await R.closeDialog();
  ok(await flag('casilla_hueco') && await tiene('rotulador_rojo') && await flag('bruno_con_banner'), 'D1 ganado con la reunión en marcha: HUECO, rotulador y adhesivo');
  ok(await logHas('¿Y si suelto la página y se queda en blanco? Un blanco no lo cobro.') && await logHas('Sellada por Aurora. Impar.'), 'el remate nuevo y la ficha sellada');
  ok(!(await logHas('¿Y quién me firma que esa página es noticia')), 'fuera «¿Y quién me firma que esa página es noticia…?»');
  ok(await aqui('maripaz_remitido') && !(await flag('reunion_terminada')), 'Maripaz vuelve a su silla: sigue en la Sala mientras dure la reunión');
  await clearLog();
  await R.run(['dar', 'ficha_pagina_7', 'maripaz_remitido']);
  ok(await logDe('maripaz_remitido', 'Ya te la he soltado. Soltarla dos veces es un contrato de permanencia.'), 'Dar la ficha con el hueco libre: «Ya te la he soltado…»');
  await guardar('simp_d1');
  // la reunión, opcional, después: Gervasio «sin turno», la tele, la estampida y el atasco
  await clearLog();
  await jugar([26, 27, 28]);
  ok(await logDe('maripaz_remitido', '¡Un momento! ¡Antes de salir, un anuncio de cinco segundos!') && await logHas('Se levanta la sesión. Lo hablamos.') && await logHas('¡Ese medio cruasán es mío!'),
    'el atasco va igual con el D1 ya ganado: el anuncio de Maripaz, el cruasán y «Se levanta la sesión»');
  ok(await logHas('¿Huir? Esta sala la tengo pagada hasta las nueve, cariño. La amortizo.') && !(await logHas('Y estoy sentada en el planillo. La página 7 no se mueve sin mí.')),
    'con el D1 ganado, se omite «Y estoy sentada en el planillo…»');
  ok(await aqui('maripaz_remitido') && await flag('sala_amazonas_maripaz_amortiza'), 'Maripaz sigue en la Sala tras el atasco (la amortiza)');
  await R.travel('ecosistema');
  ok(await aqui('maripaz_remitido') && !(await flag('sala_amazonas_maripaz_amortiza')), 'al salir Bruno de la Sala, Maripaz ya está en Comercial');
  await clearLog();
  await R.run(['dar', 'ficha_pagina_7', 'maripaz_remitido']);
  ok(await logDe('maripaz_remitido', 'Ya te la he soltado.') && !(await logHas('Ya te he firmado.')), 'en Comercial, también «Ya te la he soltado…» (fuera «Ya te he firmado…»)');
  await R.travel('sala_amazonas');
  ok(!(await aqui('maripaz_remitido')), 'y en la Sala ya no está');

  // la reunión opcional también sin haber hecho el D1 (el recorrido de antes): la abuela no la pide sola
  step('A · la reunión es opcional: la abuela no la pide; si el jugador la intenta, sí');
  {
    await nueva();
    await jugar(hasta(16));
    await jugar([17, 18]);
    await R.travel('sala_amazonas');
    const a = await abuela();
    // [S2] hasta que Maripaz pide la web, manda el hueco (su N3 lleva a Maripaz), no el CMS
    ok(a.obj === 'hueco' && !(await flag('maripaz_pide_web')), `con la web caída y sin que Maripaz la pida, en la Sala: la abuela manda al hueco, no a la reunión ni a la web (objetivo ${a.obj})`);
    await R.run(['verbo', 'mirar', 'orden_del_dia']);
    const b = await abuela();
    ok(b.obj === 'reunion', `tras Mirar el orden del día (la intenta), la abuela le ayuda con la reunión (objetivo ${b.obj})`);
    await clearLog();
    await R.run(['verbo', 'hablar', 'maripaz_remitido']);
    await R.run(['opcion', 'Siestatón no ha confirmado la página 7.']);
    await idle();
    ok(await logHas('Arréglala y te lo pongo por escrito.') && !(await G(() => !!__game.state().duel)), 'con la web caída, Maripaz atiende pero no hay duelo: «Arréglala y te lo pongo por escrito.»');
    await R.closeDialog();
  }

  // ====================================================================== avisos de réplicas
  step('Avisos: antes del D1, cuántas faltan y dónde; «Luego vuelvo.» no cuesta nada; «Contestar igual.» sigue');
  {
    await nueva();
    await jugar(hasta(16));
    await jugar([17, 18, 20, 21, 23]);
    // sin R08 (Yoli) ni R11 (el ordenador): el D1 (3 de R08, R04, R11, R14) no se gana seguro
    await setFlag('rep_11', false);
    await setFlag('libreta_pistas', 0);
    await R.travel('sala_amazonas');
    await clearLog();
    await R.run(['verbo', 'hablar', 'maripaz_remitido']);
    await R.run(['opcion', 'Siestatón no ha confirmado la página 7.']);
    await idle();
    const st = await G(() => __game.state());
    ok(st.duel && st.duel.phase === 'aviso' && JSON.stringify(st.dialog) === JSON.stringify(['Contestar igual.', 'Luego vuelvo.']), `antes del primer ataque: «Contestar igual.» / «Luego vuelvo.» (${JSON.stringify(st.dialog)})`);
    ok(await logDe('bruno', 'Para este hilo me falta una réplica. Me vale una de estas.'), 'Bruno: «Para este hilo me falta una réplica. Me vale una de estas.»');
    ok(await logDe('bruno', 'Redacción, con el CMS vivo: a Yoli, «¿Algún hilo bueno esta noche?».') && await logDe('bruno', 'Redacción: mi ordenador, sentado.'),
      'y los dos sitios, con las notas de la libreta que ya existían');
    const bits = await flag('libreta_pistas');
    ok((bits & (1 << 7)) && (bits & (1 << 10)), `las que faltan quedan apuntadas en la libreta (bits ${bits})`);
    await G(() => __game.chooseDialog(1));
    await idle();
    const st2 = await G(() => __game.state());
    ok(!st2.duel && st2.lastDuel && st2.lastDuel.result === 'aplazado' && !(await flag('duel:maripaz:perdido_n')) && !(await flag('casilla_hueco')),
      '«Luego vuelvo.»: no hay duelo, ni derrota, ni hueco');
    ok(await aqui('maripaz_remitido'), 'Maripaz vuelve a su silla');
    await R.closeDialog();
    // la abuela usa la misma cuenta (nivel 2: dónde está la primera que falta)
    await abuela();
    const a2 = await abuela();
    ok(a2.obj === 'hueco' && a2.nivel === 2 && a2.abuela.some(l => l.includes('La chica de los números tiene hilos buenos.')), `la abuela (nivel 2) dice dónde está la primera réplica que falta (${a2.abuela.join(' | ')})`);
    // «Contestar igual.»: el duelo sigue (y se puede perder y aprender, como siempre)
    await R.run(['verbo', 'hablar', 'maripaz_remitido']);
    await R.run(['opcion', 'Siestatón no ha confirmado la página 7.']);
    await idle();
    await G(() => __game.chooseDialog(0));
    await idle();
    const st3 = await G(() => __game.state());
    ok(st3.duel && st3.duel.phase === 'reply', '«Contestar igual.»: llega el primer ataque');
    await R.loseDuel();
    ok((await flag('duel:maripaz:perdido_n')) === 1, 'y se puede perder, como siempre');
    await R.closeDialog();
    // con las réplicas que hacen falta, no hay aviso
    await setFlag('rep_11', true);
    await clearLog();
    await R.run(['verbo', 'hablar', 'maripaz_remitido']);
    await R.run(['opcion', 'Siestatón no ha confirmado la página 7.']);
    await idle();
    const st4 = await G(() => __game.state());
    ok(st4.duel && st4.duel.phase !== 'aviso' && !(await logHas('Para este hilo me')), 'con tres de cuatro sabidas: sin aviso');
    await R.loseDuel().catch(() => {});
    await R.closeDialog();
  }

  // ====================================================================== D2 · 3 de 4
  step('D2 · con dos de las tres de siempre y la R03 del café, se gana');
  {
    await nueva();
    await jugar(hasta(34));
    await setFlag('rep_09', false);                 // sin la de Anselmo
    await R.travel('catacumba');
    await clearLog();
    await R.run(['verbo', 'hablar', 'teodoro_cuerpodoce']);
    await R.run(['opcion', 'Quiero firmar en tu página 7.']);
    const r = await jugarDuelo(['manual_fax']);
    ok(r && r.result === 'won' && r.misses === 1 && await flag('casilla_firma'), `D2 ganado con R06, R02 y R03 (un fallo en la R09): ${JSON.stringify(r)}`);
    ok(await logHas('ESTO LO NECESITABA PARA AYER.') && !(await logHas('Para este hilo me')), 'la R03 sale en la hoja de Teodoro; sin aviso (3 de 4 es seguro)');
    await R.closeDialog();
  }

  // ====================================================================== B · el alta de Brais en Sistemas
  step('B · el alta de Brais: ticket nº 1 de Eutimio, falta una foto; el álbum la aporta');
  await nueva();
  await clearLog();
  await jugar(hasta(43));
  ok(await logDe('ruben', 'Mi alta es el ticket nº 1 de Eutimio. Pendiente desde julio.') && await logDe('ruben', 'Y Eutimio no da de alta a nadie sin foto.'), 'Brais, en el armario: su alta es el ticket nº 1 de Eutimio (líneas nuevas)');
  ok(!(await logHas('Mi baja está en un pósit del tablero de Anselmo')) && !(await logHas('Y Anselmo no mueve un pósit sin pruebas')), 'fuera el pósit del tablero de Anselmo');
  ok(await logDe('ruben', 'De julio. El ticket es de julio.') && await logDe('ruben', 'Solo salgo de fondo, en las de Eventos.') && !(await logHas('Nadie me ha hecho nunca una foto.')),
    '[C1] 12: Bruno levanta el móvil; «De julio. El ticket es de julio.» / «Solo salgo de fondo, en las de Eventos.» (fuera «Nadie me ha hecho nunca una foto.»)');
  await R.travel('cpd');
  await clearLog();
  await R.run(['verbo', 'tirar', 'ruben']);
  ok(await logHas('No puedo sacarlo a tirones. Su alta es un ticket, y el ticket es de Eutimio.'), 'Tirar de Brais: «…Su alta es un ticket, y el ticket es de Eutimio.»');
  await clearLog();
  await G(() => __game.doVerb('usar', 'ruben', 'movil')); await idle();
  ok(await logDe('ruben', 'De hoy no le vale. El ticket es de julio.') && !(await logHas('derechos de imagen')), '[C1] 12: Usar el móvil con Brais (en el armario): «De hoy no le vale. El ticket es de julio.»');
  await R.run(['verbo', 'mirar', 'registro_tickets']);
  ok(await logHas('Ticket nº 1, julio: «Alta becario Brais». Estado: pendiente. Falta: foto.'), 'el registro: «…Estado: pendiente. Falta: foto.»');
  {
    const a = await abuela();
    ok(a.obj === 'alta', `con el álbum en la mano, la abuela habla del alta (objetivo ${a.obj})`);
  }
  await guardar('simp_43');
  await clearLog();
  // con el táper dado, Brais sale del armario con él en la mano (antes, en el kanban: test-e5-pb)
  await G(() => { __game.setFlag('taper_dado', true); window.__taper = false; const r = __game.game.actors.ruben; let h = r.hold;
    Object.defineProperty(r, 'hold', { configurable: true, get: () => h, set: (v) => { h = v; if (v && v.item === 'taper_huerfano') window.__taper = true; } }); });
  await jugar([44]);
  ok(await G(() => window.__taper), 'con el táper dado, Brais se va con el táper en la mano');
  {
    const orden = ['Una foto. Es lo único que le faltaba al nº 1.', 'Ticket nº 1. Estado: cerrado. No he tenido que subir.', '...Ya está. No es para tanto.',
      'Es lo mejor que me ha pasado en la vida.', 'El álbum, de vuelta. La foto se queda en el ticket.'];   // [C1] 3: sin los dos globos de Bruno
    const ix = [];
    for (const t of orden) ix.push(await logIdx(t));
    ok(ix.every((v, i) => v >= 0 && (i === 0 || v > ix[i - 1])), `Dar el álbum a Eutimio: las líneas, en orden (${ix.join(', ')})`);
    ok(!(await logHas('No subo. Nunca subo. Eutimio.')), 'fuera la nota del ticket en el ascensor («No subo…»)');
    ok(!(await logHas('Alta becario Brais. CERRADO.')) && !(await logHas('Baja como Titulator')), '[C1] 3: fuera «Ticket nº 1: Alta becario Brais. CERRADO.» y «Baja como Titulator. Alta como becario.»');
    ok(await flag('ruben_libre') && await tiene('ticket_n1') && await tiene('album_eventos') && !(await aqui('ruben')), 'Brais libre, el ticket nº 1 en la mano, el álbum de vuelta; el armario, vacío');
  }
  await clearLog();
  await R.run(['verbo', 'hablar', 'paco_ticket']);
  ok(!(await logHas('Ticket nº 1. Estado: cerrado.')), 'su árbol ya no repite lo del ticket nº 1');
  await R.closeDialog();
  await R.travel('pecera');
  ok(await aqui('ruben'), 'Brais, en la ventana de la Redacción');
  await clearLog();
  await R.run(['verbo', 'hablar', 'ruben']);
  // [S2] sin R15 (el recorrido canónico solo pregunta por los discursos), el árbol de la ventana; al salir, la línea
  ok(JSON.stringify(await opciones()) === JSON.stringify(['¿Te llegaban correos de Tadeo?', 'Ahora vuelvo.']), 'sin R15: el árbol de la ventana (Tadeo y la despedida)');
  await R.closeDialog();
  ok(await logDe('ruben', 'Estoy esperando a que salga el sol. Me han dicho que existe.'), '«Estoy esperando a que salga el sol…»');
  await R.run(['verbo', 'mirar', 'pantalla_anselmo']);
  await R.run(['verbo', 'mirar', 'pantalla_anselmo']);
  ok(!(await logHas('ACCESO REVOCADO: TITULATOR 3000')), 'la pantalla de Anselmo aún no dice REVOCADO (eso es del kanban, opcional)');

  // ====================================================================== D · los opcionales del Acto III
  step('D · opcionales: el álbum a Anselmo (sus cinco líneas, se lo devuelve) y el kanban con Brais libre');
  await clearLog();
  await R.run(['dar', 'album_eventos', 'anselmo_monolito']);
  await R.closeDialog();
  ok(await logDe('anselmo_monolito', '¿De dónde vienen estas fotos? De Eventos. De fuera.') && await logDe('anselmo_monolito', 'Las fotos me valen. Pero yo no escribo columnas nuevas.'),
    'Anselmo y el álbum: sus líneas');
  ok(await tiene('album_eventos') && await flag('album_validado'), 'el álbum no se lo queda');
  await clearLog();
  await jugar([45]);
  for (const t of ['¿Con qué has escrito eso? ...Rotulador de Comercial. De fuera.', 'Salida en valor. Ni hecho ni muerto, pero sale.', 'La frase la escribió Brais. Brais tenía alta. ...Entonces es de la casa.',
    'Columna nueva. La primera que no dice que no.', 'Revocado. Fecha: hoy. Efectos: julio.', 'Nos hemos quedado sin IA de la casa.', 'SEGUIREMOS INFORMANDO.']) ok(await logHas(t), `kanban: «${t}»`);
  ok(!(await logHas('El tablero va conectado al registro de Eutimio.')) && !(await logHas('Eutimio ha mandado primero el papeleo.')) && !(await logHas('No subo. Nunca subo.')), 'kanban: sin el ascensor ni las líneas del papeleo de Eutimio');
  await R.run(['verbo', 'mirar', 'pantalla_anselmo']);
  await R.run(['verbo', 'mirar', 'pantalla_anselmo']);
  ok(await logHas('ACCESO REVOCADO: TITULATOR 3000'), 'tras el kanban, la pantalla: «ACCESO REVOCADO: TITULATOR 3000»');

  // ====================================================================== C · D4 con cuatro fallos + aviso en la puerta
  step('C · la puerta de la Sala avisa; con cinco réplicas justas el D4 se gana siempre');
  {
    await jugar([46]);
    // el ejemplo de la propuesta (5.1): sabe Gertrudis (R10), los discursos (R13), la coma (R16), el ordenador de
    // Gervasio (R07) y Tadeo (R15); no sabe Eutimio (R12), Celestino (R05) ni el tablón (R01)
    await setFlag('rep_12', false); await setFlag('rep_05', false); await setFlag('rep_01', false);
    await setFlag('rep_07', true); await setFlag('rep_15', true);
    await guardar('simp_47');
    // con cuatro: aviso en la puerta
    await setFlag('rep_15', false);
    await clearLog();
    await R.run(['verbo', 'usar', 'puerta_sala']);
    ok(JSON.stringify(await opciones()) === JSON.stringify(['Contestar igual.', 'Luego vuelvo.']) && await logDe('bruno', 'Para Íñigo me falta una réplica. Me vale una de estas.'),
      'la puerta, con cuatro de cinco: «Para Íñigo me falta una réplica. Me vale una de estas.»');
    ok(await logDe('bruno', 'Sistemas: a Eutimio, «¿Algún cotilleo del consultor?».') && !(await logHas('Sistemas: a Brais')),
      'los sitios: ninguno en el armario (Brais ya no está en él)');
    ok(((await flag('libreta_pistas')) & (1 << 14)) !== 0, '[S3] la R15 (Brais, en la ventana) cuenta como aprendible: queda apuntada en la libreta');
    await G(() => __game.chooseDialog(1));
    await idle();
    ok((await sala()) === 'pajarera' && !(await flag('climax_entrada')), '«Luego vuelvo.»: Bruno no entra');
    const a = await abuela(); await abuela(); const a3 = await abuela();
    void a;
    ok(a3.obj === 'inigo' && a3.bruno.includes('Me faltan réplicas.'), `la abuela (misma cuenta): faltan réplicas para el D4 (${a3.bruno.join(' | ')})`);
    // «Contestar igual.»: entra y el duelo no repite el aviso
    await clearLog();
    await R.run(['verbo', 'usar', 'puerta_sala']);
    await G(() => __game.chooseDialog(0));
    await idle();
    const st = await G(() => __game.state());
    ok(st.room === 'sala_amazonas' && st.duel && st.duel.phase !== 'aviso' && (await G(() => __game.log.filter(l => String(l.text).startsWith('Para Íñigo me')).length)) === 1,
      '«Contestar igual.»: entra; el duelo no repite el aviso');
    await R.loseDuel().catch(() => {});
    await idle();
    // [S3] con Brais en la ventana, R13 y R15 vuelven a ser aprendibles: el aviso, la libreta y la abuela dicen el sitio
    // de verdad («Redacción: a Brais, …», la nota de siempre con el sitio cambiado)
    {
      const NOTA13 = 'Redacción: a Brais, «¿Escribiste tú los discursos de Íñigo?».', NOTA15 = 'Redacción: a Brais, «¿Te llegaban correos de Tadeo?».';
      await cargar('simp_47');
      ok(await flag('ruben_libre') && !(await flag('lector_derribado')), 'Brais libre, en la ventana');
      // sin R12, R13, R05 y R15 (sabe cuatro de cinco): los tres primeros sitios son Eutimio, Brais (R13) y Celestino
      await setFlag('rep_01', true); await setFlag('rep_13', false); await setFlag('rep_15', false); await setFlag('libreta_pistas', 0);
      await clearLog();
      await R.run(['verbo', 'usar', 'puerta_sala']);
      ok(await logDe('bruno', 'Para Íñigo me falta una réplica. Me vale una de estas.') && await logDe('bruno', NOTA13) && !(await logHas('Sistemas: a Brais')),
        `la puerta: con Brais libre, la R13 cuenta y su nota dice dónde está («${NOTA13}»)`);
      const bits = await flag('libreta_pistas');
      ok((bits & (1 << 12)) && (bits & (1 << 14)), `R13 y R15, apuntadas en la libreta (bits ${bits})`);
      await G(() => __game.chooseDialog(1));
      await idle();
      const lib = await G(async () => (await import('./content/items.js')).pistasLibreta(__game.game.condApi()));
      ok(lib.includes(NOTA13) && lib.includes(NOTA15) && !lib.some(t => t.startsWith('Sistemas: a Brais')), `la libreta, con el sitio de la ventana (${JSON.stringify(lib)})`);
      // solo faltan las de Brais (y dos más): la abuela, con su línea de siempre; Bruno, al colgar, el sitio de verdad
      await setFlag('rep_12', true); await setFlag('rep_05', true); await setFlag('rep_16', false); await setFlag('rep_01', false);
      const r = await G(async () => (await import('./content/game.js')).replicasQueFaltan(__game.game.condApi(), 'inigo'));
      ok(JSON.stringify(r) === JSON.stringify(['rep_13', 'rep_16', 'rep_01', 'rep_15']), `replicasQueFaltan (D4): las de Brais también (${JSON.stringify(r)})`);
      await abuela(); const b2 = await abuela(); const b3 = await abuela();
      ok(b2.obj === 'inigo' && b2.abuela.includes('El chico del armario escribía los discursos. Pregúntale.'), `la abuela (nivel 2): la R13, con su línea de siempre (${b2.abuela.join(' | ')})`);
      ok(b3.bruno.includes('Me faltan réplicas.') && b3.bruno.includes(NOTA13) && !b3.bruno.some(t => t.startsWith('Sistemas: a Brais')), `Bruno, al colgar (nivel 3): «${NOTA13}» (${b3.bruno.join(' | ')})`);
      // y se aprenden donde dice: en la ventana
      await R.travel('pecera');
      await R.run(['verbo', 'hablar', 'ruben']);
      await R.run(['opcion', '¿Escribiste tú los discursos de Íñigo?']);
      await idle();
      await R.closeDialog();
      ok(await flag('rep_13'), 'la R13, aprendida en la ventana, donde dice la nota');
      const r2 = await G(async () => (await import('./content/game.js')).replicasQueFaltan(__game.game.condApi(), 'inigo'));
      ok(!r2.includes('rep_13'), `ya no falta la R13 (${JSON.stringify(r2)})`);
      // con el lector derribado (el final), ya no se pueden aprender: no se dice dónde
      const sinLector = await G(async () => { const g = __game.game; g.state.flags.lector_derribado = true;
        const c = (await import('./content/duelo.js')).cuentaReplicas(g.condApi(), 'inigo'); g.state.flags.lector_derribado = false; return c; });
      ok(sinLector.sin.includes('rep_15') && !sinLector.donde.includes('rep_15'), 'con el lector derribado, la R15 falta pero no se dice dónde');
    }
    // con cinco justas: sin aviso, y se gana empiece por donde empiece el mazo (revanchas)
    const DECK = ['R10', 'R12', 'R13', 'R05', 'R16', 'R01', 'R07', 'R15'];
    for (const empieza of DECK) {
      await cargar('simp_47');
      await G(e => { __game.setFlag('duel:inigo:empieza', e); __game.setFlag('duel:inigo:perdido_n', 1); }, empieza);
      await clearLog();
      await R.run(['verbo', 'usar', 'puerta_sala']);
      const sinAviso = !(await G(() => __game.log.some(l => String(l.text).startsWith('Para Íñigo me'))));
      const r = await jugarDuelo(['ticket_n1', 'acta_reunion', 'correo_evaristo']);
      ok(sinAviso && r && r.result === 'won' && r.misses <= 3, `D4 con cinco justas, empezando por ${empieza}: sin aviso y ganado (${JSON.stringify(r)})`);
    }
    // y el final, intocable
    await R.run(['verbo', 'empujar', 'lector_medio']);
    await idle();
    const fin = await G(() => { const L = __game.log.map(l => `${l.who}|${l.text}`); return { i: L.findIndex(l => l.includes('Abrígate tú.')), j: L.findIndex(l => l.includes('¡Me ha contestado el periódico!')), k: L.findIndex(l => l.startsWith('tarjeta|FE DE ERRATAS')) }; });
    ok(fin.i >= 0 && fin.j > fin.i && fin.k > fin.j, `el final: «Abrígate tú.» → «¡Me ha contestado el periódico!» → FE DE ERRATAS (${JSON.stringify(fin)})`);
  }

  // ====================================================================== [S2] el veredicto del juez
  step('[S2] Datos: el correo de Evaristo en el primer remate del D4; la ficha');
  {
    const w = await G(() => __game.game.content.duels.opponents.inigo.finishers[0].wrongObject);
    ok(w.correo_evaristo === 'Controlling, en azul. Cuando haya algo firmado, lo leo.' && w.acta_reunion === 'Un acta. Muy analógico. Luego la leemos.',
      'D4, primer remate: el correo de Evaristo tiene su línea (y el acta, la de siempre)');
    const n3 = await G(async () => (await import('./content/pistas.js')).OBJETIVOS.find(o => o.id === 'nota').niveles);
    ok(n3[1] === '¿Has hecho la cuenta de gastos? Hazla mal, que las malas vuelven con copia.'
      && JSON.stringify(n3[2]) === JSON.stringify(['Lo del bolsillo vale de justificante. Y que te enseñe una bien hecha.', 'Administración: la cena, con el azúcar. Y «enséñeme una nota bien hecha».']),
      'nota de gasto: la N2 igual; la N3 ya no dice «hazla bien» (pide que Begoña enseñe una)');
  }
  step('[S2] El objetivo del CMS no cuenta hasta que Maripaz pide la web');
  {
    await nueva();
    await jugar(hasta(16));
    await R.travel('cpd');                         // en Sistemas, la sala del CMS (la regleta)
    ok(await flag('acto_2_iniciado') && !(await flag('maripaz_pide_web')) && !(await flag('cms_vivo')), 'Acto II, Maripaz aún no ha hablado de la web, el CMS caído (en Sistemas)');
    const a = await abuela();
    ok(a.obj !== 'cms', `sin «maripaz_pide_web», la abuela no habla de la web (objetivo ${a.obj})`);
    const meta = await G(async () => { __game.clearLog(); await __game.doVerb('mirar', 'bruno'); await __game.waitIdle(); return __game.log.map(l => String(l.text)); });
    ok(!meta.some(t => t.includes('Sin web, Maripaz no pasa a Siestatón.')), `«Mirar a Bruno» no nombra a Maripaz ni Siestatón (${meta.join(' | ')})`);
    await setFlag('maripaz_pide_web', true);
    const b = await abuela();
    ok(b.obj === 'cms', `con «maripaz_pide_web», el objetivo es el CMS (objetivo ${b.obj})`);
  }

  step('[S2] El ordenador de Gervasio se lee en el Acto III, con Gervasio en la puerta');
  {
    await nueva();
    await jugar(hasta(16));
    await R.travel('pajarera');
    await G(() => { const a = __game.game.actors.gervasio_acta; a.room = 'pajarera'; });
    await setFlag('rep_07', false);
    await clearLog();
    await R.run(['verbo', 'mirar', 'ordenador_gervasio']);
    ok(await logHas('Con Gervasio delante, leerle el correo sería periodismo de investigación.') && !(await flag('rep_07')), 'Acto II, con Gervasio delante: no se lee (sin R07)');
    await nueva();
    await jugar(hasta(39));
    await R.travel('pajarera');
    ok(await flag('acto_3_iniciado') && await aqui('gervasio_acta'), 'Acto III: Gervasio, en los Despachos (en la puerta de la Sala)');
    await setFlag('rep_07', false);
    await clearLog();
    await R.run(['verbo', 'mirar', 'ordenador_gervasio']);
    ok(await logHas('Enviados. Gervasio a Teodoro: "Me consta que esto ya lo hablamos".') && await flag('rep_07') && !(await logHas('periodismo de investigación')),
      'Acto III, con Gervasio en la puerta: el ordenador se lee y se aprende la R07');

    // la puerta de la Sala con el acta: sin haber encontrado a Brais / con Brais en el armario
    step('[S2] La puerta de la Sala con el acta: no nombra a Brais antes de encontrarlo');
    // el D3 del paso 46, a mano (su `esp` pide el ganador del Discover, que sale al encontrar a Brais)
    for (const a of paso(46).acc) await R.run(a);
    await idle();
    ok(await flag('duelo_gervasio_ganado') && await flag('sala_abierta') && await tiene('acta_reunion') && !(await flag('ruben_encontrado')), 'D3 ganado antes de encontrar a Brais: el acta en la mano');
    await clearLog();
    await R.run(['verbo', 'usar', 'puerta_sala']);
    ok(await logDe('bruno', 'Tengo el acta. Pero en el armario 27 sigue tecleando alguien.') && !(await G(() => __game.log.some(l => String(l.text).includes('Brais')))) && (await sala()) === 'pajarera',
      'sin «ruben_encontrado»: «…en el armario 27 sigue tecleando alguien.» (sin nombrar a Brais) y no entra');
    await jugar([40]);
    await R.travel('pajarera');
    await clearLog();
    await R.run(['verbo', 'usar', 'puerta_sala']);
    ok(await logDe('bruno', 'Tengo el acta. Pero sin el alta de Brais, Íñigo me desapalanca.') && (await sala()) === 'pajarera',
      'con Brais encontrado y aún en el armario: «…sin el alta de Brais, Íñigo me desapalanca.»');
    ok(!(await logHas('sin lo de Brais')), 'fuera «sin lo de Brais»');
  }

  step('[S2] La silla 112: Bruno la ata a Pilar solo si Pilar ya ha dicho que le falta');
  {
    await nueva();
    await jugar(hasta(41));
    await guardar('s2_41');
    for (const falta of [false, true]) {
      await cargar('s2_41');
      await setFlag('eventos_falta_112', falta);
      await clearLog();
      await R.run(['verbo', 'mirar', 'silla_armario']);
      const dice = await logDe('bruno', 'La 112 que le falta a Pilar. Tengo que decírselo.');
      ok(await flag('silla_112_vista') && dice === falta, `Mirar la silla, ${falta ? 'con' : 'sin'} «eventos_falta_112»: ${falta ? 'la línea de Bruno' : 'sin la línea'}`);
      await cargar('s2_41');
      await setFlag('eventos_falta_112', falta);
      await clearLog();
      await R.run(['verbo', 'hablar', 'ruben']);
      await R.run(['opcion', '¿De dónde es esa silla?']);
      await idle();
      await R.closeDialog();
      const dice2 = await logDe('bruno', 'La 112 que le falta a Pilar. Tengo que decírselo.');
      ok(await logDe('ruben', 'Me la trajo Íñigo.') && await flag('silla_112_vista') && dice2 === falta,
        `«¿De dónde es esa silla?», ${falta ? 'con' : 'sin'} «eventos_falta_112»: ${falta ? 'la línea de Bruno' : 'sin la línea'}`);
    }
  }

  step('[S2] Anselmo: «Necesito la baja de Brais.» y «Mira este álbum.» solo con Brais libre');
  {
    await nueva();
    await jugar(hasta(43));
    ok(await tiene('album_eventos') && await flag('ruben_encontrado') && !(await flag('ruben_libre')), 'Brais en el armario, el álbum en la mano');
    await R.travel('pecera');
    await R.run(['verbo', 'hablar', 'anselmo_monolito']);
    await idle();
    const o1 = await opciones();
    ok(!o1.includes('Necesito la baja de Brais.') && !o1.includes('Mira este álbum.') && o1.length <= 6, `con Brais en el armario: ni la baja ni el álbum (${JSON.stringify(o1)})`);
    await R.closeDialog();
    // [S3] el verbo directo, igual: Dar el álbum a Anselmo con Brais en el armario → la de por defecto, y nada más
    await clearLog();
    await R.run(['dar', 'album_eventos', 'anselmo_monolito']);
    await idle();
    const dlg = await opciones();
    await R.closeDialog();
    ok(await logDe('anselmo_monolito', '¿De dónde viene? Si no lo sabes, no lo cojo.') && !(await logHas('¿De dónde vienen estas fotos?')) && !(await logHas('Las fotos me valen.')) && !dlg.length,
      `Dar el álbum a Anselmo con Brais en el armario: «¿De dónde viene? Si no lo sabes, no lo cojo.», sin árbol (${JSON.stringify(dlg)})`);
    ok(!(await flag('album_validado')) && await tiene('album_eventos'), 'y nada más: sin album_validado, el álbum en la mano');
    await jugar([44]);
    await R.travel('pecera');
    await R.run(['verbo', 'hablar', 'anselmo_monolito']);
    await idle();
    const o2 = await opciones();
    ok(o2.includes('Necesito la baja de Brais.') && o2.includes('Mira este álbum.') && o2.length <= 6, `con Brais libre: la baja y el álbum, seis como mucho (${JSON.stringify(o2)})`);
    await R.run(['opcion', 'Necesito la baja de Brais.']);
    await idle();
    ok(await logDe('anselmo_monolito', 'Para darlo por hecho, pruebas de que existió. Fotos. Actas. Algo.'), 'la baja: «…pruebas de que existió. Fotos…»');
    await R.closeDialog();
  }

  step('[S2] Brais en la ventana: R13 y R15, si faltan; el kanban opcional, jugable después');
  {
    // el recorrido canónico aprende R13 en el armario, no R15: en la ventana, solo Tadeo
    await nueva();
    await jugar(hasta(44));
    await R.travel('pecera');
    ok(await aqui('ruben') && await flag('rep_13') && !(await flag('rep_15')), 'Brais en la ventana; Bruno sabe R13, no R15');
    await clearLog();
    await R.run(['verbo', 'hablar', 'ruben']);
    await idle();
    const o1 = await opciones();
    ok(JSON.stringify(o1) === JSON.stringify(['¿Te llegaban correos de Tadeo?', 'Ahora vuelvo.']), `sin R15: Tadeo y la despedida (${JSON.stringify(o1)})`);
    await R.run(['opcion', '¿Te llegaban correos de Tadeo?']);
    await idle();
    ok(await flag('rep_15') && await logDe('ruben', 'La IA era yo. Le decía que sí. Por no discutir.'), 'R15 aprendida en la ventana, con las líneas del armario');
    const o2 = await opciones();
    ok(JSON.stringify(o2) === JSON.stringify(['Ahora vuelvo.']), `después, solo la despedida (${JSON.stringify(o2)})`);
    await R.closeDialog();
    ok(await logDe('ruben', 'Estoy esperando a que salga el sol. Me han dicho que existe.'), '«Ahora vuelvo.»: «Estoy esperando a que salga el sol…»');
    await clearLog();
    await R.run(['verbo', 'hablar', 'ruben']);
    await idle();
    ok(!(await opciones()).length && await logDe('ruben', 'Estoy esperando a que salga el sol.'), 'con las dos sabidas: la línea de siempre, sin árbol');

    // sin haber preguntado por los discursos en el armario: R13 en la ventana y el kanban (pide R13)
    await nueva();
    await jugar(hasta(40));
    await jugar([42, 43, 44]);
    ok(!(await flag('rep_13')) && await flag('ruben_libre'), 'Brais libre sin que Bruno sepa R13');
    await R.travel('pecera');
    await R.run(['verbo', 'hablar', 'ruben']);
    await idle();
    const o3 = await opciones();
    ok(JSON.stringify(o3) === JSON.stringify(['¿Escribiste tú los discursos de Íñigo?', '¿Te llegaban correos de Tadeo?', 'Ahora vuelvo.']), `sin las dos: las dos opciones del armario y la despedida (${JSON.stringify(o3)})`);
    await R.run(['opcion', '¿Escribiste tú los discursos de Íñigo?']);
    await idle();
    ok(await flag('rep_13') && await logDe('ruben', '«¿A cuántos días por año?».'), 'R13 aprendida en la ventana');
    await R.closeDialog();
    await R.run(['dar', 'album_eventos', 'anselmo_monolito']);
    await R.closeDialog();
    await clearLog();
    await jugar([45]);
    ok(await flag('posit_descopeado') && await logHas('SEGUIREMOS INFORMANDO.'), 'el kanban opcional, jugable con la R13 de la ventana');
    await jugar([46, 47, 48, 49]);
    ok(!!(await G(() => __game.state().finished && __game.state().finished.flags.juego_terminado)), 'y la partida se termina');
  }

  // ====================================================================== partidas viejas
  step('Partida vieja a mitad del Acto III: el álbum ya en manos de Anselmo y Brais en el armario');
  {
    await cargar('simp_43');
    await G(() => {
      const k = __game.game.slotKey('simp_43'), d = JSON.parse(localStorage.getItem(k));
      const st = d.state;
      st.inventory = st.inventory.filter(i => i !== 'album_eventos');      // (Anselmo se lo quedaba)
      st.flags.album_validado = true;
      localStorage.setItem(__game.game.slotKey('simp_vieja'), JSON.stringify(d));
    });
    await nueva();
    await cargar('simp_vieja');
    ok(await tiene('album_eventos') && await flag('album_validado') && !(await flag('ruben_libre')), 'al cargar: el álbum vuelve a la mano (lo visto por Anselmo, visto queda)');
    const a = await abuela();
    ok(a.obj === 'alta', `la abuela manda a Eutimio (objetivo ${a.obj})`);
    await jugar([44, 46, 47, 48, 49]);
    ok(!!(await G(() => __game.state().finished && __game.state().finished.flags.juego_terminado)), 'y la partida se termina');
  }
  step('Partida vieja a mitad del Acto II, esperando a que acabe la reunión (D1 sin jugar): sigue');
  {
    await nueva();
    await jugar(hasta(25));
    await jugar([26, 27]);
    await guardar('simp_a2');
    await nueva();
    await cargar('simp_a2');
    await jugar([29]);
    ok(await flag('casilla_hueco') && !(await flag('reunion_terminada')), 'el D1 se juega con la reunión a medias, sin terminarla');
    await jugar(despues(29, 49));
    ok(!!(await G(() => __game.state().finished && __game.state().finished.flags.juego_terminado)), 'y la partida se termina sin la reunión');
  }

  const errs = await G(() => __game.errors.filter(e => !e.warn).map(e => e.msg));
  ok(!errs.length, 'sin errores del motor ' + errs.join(' | '));
} catch (e) {
  failures++;
  console.log('\n  ✗ FALLO: ' + (e instanceof StepFail ? e.message : (e && e.stack) || e));
  try {
    const log = await G(() => __game.log.slice(-12).map(l => `${l.who || '—'}: ${l.text}`));
    console.log('    últimas líneas:\n      ' + log.join('\n      '));
    await shot('fallo');
  } catch (_) { /* ignore */ }
}
if (consoleErrors.length) { failures++; console.log('\nErrores de consola:\n  ' + consoleErrors.join('\n  ')); }
console.log(failures ? `\nSIMPLIFICACIÓN: FALLA (${failures} de ${checks})` : `\nSIMPLIFICACIÓN: OK (${checks} comprobaciones)`);
await browser.close();
server.close();
process.exit(failures ? 1 : 0);
