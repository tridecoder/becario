#!/usr/bin/env node
// Test del paquete P4 (ENMIENDA E2, docs/guion2/ENMIENDA_E2.md §11 P4): Sala Amazonas (reunión, estampida con el anuncio
// de Maripaz, pop-up de la X menguante, página 7 según Comercial, D1 y el adhesivo «SU ANUNCIO AQUÍ»), Marketing y
// Comercial (sin Borja: su aro de luz con el móvil que publica solo; el anuncio antes de entrar; el monitor de Comercial;
// el árbol y los verbos de Maripaz; el portátil de Tadeo con seis reenvíos), Eventos ([P12] la negativa del álbum, `once`) y
// clímax (D4 con R16 y el tercer remate: Evaristo llama por el teléfono de conferencias; la factura con coma).
//   node tools/test-comedia-p4.mjs            (modo rápido; comprueba también los planos detalle sin modo rápido)
//   node tools/test-comedia-p4.mjs --shots    además guarda capturas en tools/shots/e2-p4-*.png (y e3-*.png)
// ENMIENDA E3 §4: la opción «¿Usted se lee el periódico?» del árbol de Maripaz (B19) y M1, Dar la pieza a Maripaz en
// Marketing (B24: entera la 1.ª vez, entera otra vez, recortada).
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';
import { createRunner, StepFail } from './walk-lib.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const shotsDir = path.join(here, 'shots');
fs.mkdirSync(shotsDir, { recursive: true });

const server = createServer(path.resolve(here, '..'));
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
const consoleErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
const G = (fn, arg) => page.evaluate(fn, arg);
const state = () => G(() => __game.state());
const R = createRunner(page);

let pass = 0, failN = 0;
const ok = (c, msg) => { if (c) { pass++; console.log('  ✓ ' + msg); } else { failN++; console.log('  ✗ ' + msg); } };
const step = (t) => console.log('\n' + t);
const logHas = (t) => G(t => __game.log.filter(l => String(l.text).includes(t)).length, t);
const logWho = (t) => G(t => (__game.log.find(l => String(l.text).includes(t)) || {}).who, t);
const flag = (k) => G(k => { const f = __game.state().finished; return __game.game.state ? __game.getFlag(k) : (f ? f.flags[k] : undefined); }, k);
const setFlags = (o) => G(o => { for (const [k, v] of Object.entries(o)) __game.setFlag(k, v); }, o);
const give = (...ids) => G(ids => ids.forEach(i => __game.giveItem(i)), ids);
const verb = (v, t, i) => G(([v, t, i]) => __game.doVerb(v, t, i || null), [v, t, i]);
const opts = () => G(() => __game.currentDialogOptions());
const choose = (t) => R.chooseByText(t);
const inRoom = async (id) => { const a = (await state()).actors[id]; return a && a.room; };
// las capturas de ENMIENDA E3 van con su propio prefijo (`e3-…`)
const snap = (name) => page.screenshot({ path: path.join(shotsDir, name.startsWith('e3-') ? `${name}.png` : `e2-p4-${name}.png`) });
const shot = async (name) => {
  if (!args.shots) return;
  await G(() => __game.skipText(false));
  await page.waitForTimeout(350);
  await snap(name);
  await G(() => __game.skipText(true));
};
async function esperaLog(t, ms = 15000) { for (let i = 0; i < ms / 40 && !(await logHas(t)); i++) await page.waitForTimeout(40); }
/** Captura a mitad de una escena (sin modo rápido): lanza `fn` sin esperar, espera a que salga `texto` y fotografía. */
async function shotDuring(name, fn, texto, extraMs = 600, maxMs = 60000) {
  if (!args.shots) { await fn(); return; }
  await G(() => __game.skipText(false));
  const p = fn();
  await esperaLog(texto, maxMs);
  await page.waitForTimeout(extraMs);
  await snap(name);
  await G(() => __game.skipText(true));
  await p;
  await G(() => __game.waitIdle());
}
/** Un plano detalle visto SIN modo rápido (siempre, con o sin --shots): lanza `fn`, espera a que se abra el plano
 *  `titulo` (y, si se pide, a que salga `texto`), comprueba, fotografía y termina en modo rápido. Devuelve el estado
 *  del plano al abrirse y lo que devuelva `alAbrir`. */
async function duranteDetalle(fn, { titulo, texto = null, esperaMs = 700, shotName = null, alAbrir = null } = {}) {
  await G(() => __game.skipText(false));
  const p = fn();
  let d = null;
  for (let i = 0; i < 700; i++) { d = (await state()).detalle; if (d && (!titulo || d.titulo === titulo)) break; d = null; await page.waitForTimeout(25); }
  let extra = null;
  if (d) {
    if (texto) await esperaLog(texto, 12000);
    await page.waitForTimeout(esperaMs);
    if (alAbrir) extra = await alAbrir();
    if (shotName && args.shots) await snap(shotName);
  }
  await G(() => __game.skipText(true));
  await p;
  await G(() => __game.waitIdle());
  return { d, extra };
}
async function pickWeak() {
  for (let k = 0; k < 3; k++) {
    const st = await state();
    const i = st.duel.weakIndex;
    const comodin = st.dialog[i].startsWith('Enviado desde');
    await G(i => __game.chooseDialog(i), i);
    if (!comodin) return;
  }
}
async function fresh() { await G(() => __game.newGame()); await G(() => __game.waitIdle()); }
async function enterClimax() {
  await G(() => { __game.gotoRoom('sala_amazonas'); });
  for (let i = 0; i < 300; i++) { const s = await state(); if (s.duel && s.dialog) return; await page.waitForTimeout(40); }
  throw new Error('el clímax no abre el duelo D4');
}
const D4_REPS = { rep_10: true, rep_12: true, rep_13: true, rep_05: true, rep_16: true, rep_01: true, rep_07: true, rep_15: true };
const ACTO3 = { torno_abierto: true, inigo_presentado: true, chaqueta_en_lector: true, silla_libre: true, acto_2_iniciado: true,
  aurora_conto_pasos: true, reunion_terminada: true, casilla_hueco: true, duelo_maripaz_ganado: true, acto_3_iniciado: true,
  pagina_cerrada: true, ruben_encontrado: true, ruben_libre: true, sala_abierta: true, duelo_gervasio_ganado: true,
  evaristo_escuchado: true, coma_bendecida: true, correo_evaristo_listo: true };

try {
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload();
  await page.waitForFunction(() => !!window.__game);
  await G(() => __game.skipText(true));
  await R.startDismisser();
  await fresh();
  await setFlags({ torno_abierto: true, inigo_presentado: true });

  // ================================================================ MARKETING Y COMERCIAL · Acto I
  step('Marketing y Comercial, Acto I: el anuncio antes de entrar (§4.2.4), sin Borja (§3)');
  await G(() => __game.gotoRoom('administracion'));
  await G(() => __game.clearLog());
  {
    const { d, extra } = await duranteDetalle(() => G(() => __game.gotoRoom('ecosistema', 'administracion')), {
      titulo: 'ANUNCIO', esperaMs: 1300,
      alAbrir: async () => {
        const st0 = (await state()).detalle;
        if (args.shots) await snap('interstitial');
        await page.mouse.click(480, 300);                     // un clic NO lo cierra durante la cuenta atrás
        await page.waitForTimeout(150);
        const st1 = (await state()).detalle;
        if (args.shots) { await page.waitForTimeout(3700); await snap('interstitial-saltar'); }
        return { st0, sigue: !!st1 };
      } });
    ok(d && d.titulo === 'ANUNCIO' && d.cuenta === 5000 && d.bloqueado, 'plano «ANUNCIO»: cuenta atrás de 5 s, bloqueado');
    ok(extra && extra.sigue, 'un clic no salta el anuncio antes de los 5 s');
  }
  ok(await logHas('Bienvenido a Comercial. Podrás pasar en cinco segundos.') === 1 && await logHas('Se llama interstitial. Son ingresos.') === 1, 'Maripaz: «Se llama interstitial. Son ingresos.»');
  ok((await flag('ecosistema_interstitial')) === true, 'ecosistema_interstitial');
  {
    const a = (await state()).actors.maripaz_remitido;
    ok(a.room === 'ecosistema' && Math.abs(a.x - 328) < 3, 'Maripaz vuelve a su mesa');
  }
  await G(() => __game.gotoRoom('pecera'));
  await G(() => __game.clearLog());
  await G(() => __game.gotoRoom('ecosistema'));
  ok(await logHas('Se llama interstitial') === 0, 'el anuncio de entrada sale una vez');
  ok(!(await state()).actors.borja_engagement || (await inRoom('borja_engagement')) !== 'ecosistema', 'Borja ya no está en Marketing');
  ok(await G(() => __game.objects().some(o => o.id === 'aro_borja' && o.visible)), 'el aro de luz de Borja (objeto) a la vista');

  step('El aro de luz de Borja: publica solo (§3.2)');
  await G(() => __game.clearLog());
  await verb('mirar', 'aro_borja');
  ok(await logHas('Borja se fue a las seis.') === 1 && await logHas('publicaciones programadas hasta el lunes') === 1, 'Mirar (1.ª)');
  await verb('mirar', 'aro_borja');
  ok(await logHas('Programado: lunes, 9:00. Feliz lunes, [NOMBRE].') === 1, 'Mirar (2.ª): plantilla sin rellenar');
  ok(await logHas('página 7') === 0, 'sin pagina_cerrada no menciona la página 7 (B3)');
  if (args.shots) await shotDuring('aro-hola', async () => { await verb('hablar', 'aro_borja'); }, 'Publicando: «¿Hola?». Emoji de fuego.', 500);
  else await verb('hablar', 'aro_borja');
  ok(await logHas('Publicando: «¿Hola?». Emoji de fuego.') === 1 && await logWho('Publicando: «¿Hola?»') === 'aro_borja', 'Hablar (1.ª): publica lo que oye (voz del aro)');
  await verb('hablar', 'aro_borja');
  ok(await logHas('Publicando: «Deja de publicar lo que digo». Emoji de fuego.') === 1, 'Hablar (2.ª)');
  if (args.shots) await shotDuring('aro-silencio', async () => { await verb('hablar', 'aro_borja'); }, '[SILENCIO INCÓMODO]', 500);
  else await verb('hablar', 'aro_borja');
  ok(await logHas('Publicando: [SILENCIO INCÓMODO]. Emoji de fuego.') === 1, 'Hablar (3.ª): publica el silencio');
  ok((await flag('aro_borja_hablar_n')) === 3 && (await flag('aro_borja_mirar_n')) === 2, 'contadores del aro');
  await verb('usar', 'aro_borja');
  await verb('usar', 'aro_borja');
  ok(await logHas('Damos la bienvenida a [NOMBRE]') === 1 && await logHas('[NOMBRE], otra vez. Emoji de aplausos.') === 1, 'Usar (1.ª y 2.ª)');
  await verb('empujar', 'aro_borja');
  await verb('cerrar', 'aro_borja');
  ok(await logHas('Emoji de cohete.') === 1 && await logHas('se lo ha copiado a Pilar') === 1, 'Empujar y Cerrar');
  await verb('hablar', 'embudo_marketing');
  ok(await logHas('Publicando: ¿Qué hay al final del embudo? Emoji de embudo.') === 1, 'el embudo: lo publica el móvil');
  await setFlags({ pagina_cerrada: true });
  await verb('mirar', 'aro_borja');
  ok(await logHas('Exclusiva en la página 7, por [NOMBRE]. Emoji de fuego.') === 1 && await logHas('Pone «[NOMBRE]».') === 1
    && await logHas('Mi primera firma') === 0, 'con pagina_cerrada: la exclusiva, una vez ([C1] 20: «Pone «[NOMBRE]».», sin «Mi primera firma en redes.»)');
  await setFlags({ pagina_cerrada: false });

  step('El monitor de Comercial (§4.4) y el árbol de Maripaz');
  await G(() => __game.clearLog());
  {
    const { d } = await duranteDetalle(() => verb('mirar', 'pantalla_comercial'), { titulo: 'LA PORTADA, SEGÚN COMERCIAL', texto: 'Un anuncio. Otro.', esperaMs: 500, shotName: 'portada-comercial' });
    ok(d && d.titulo === 'LA PORTADA, SEGÚN COMERCIAL', 'Mirar (1.ª): plano detalle de la portada');
  }
  ok(await logHas('Una línea de noticia. Otro anuncio.') === 1, 'Mirar (1.ª): «Un anuncio. Otro. Un vídeo…»');
  await verb('mirar', 'pantalla_comercial');
  ok(await logHas('«Se ve demasiado».') === 1 && (await flag('pantalla_comercial_n')) === 2, 'Mirar (2.ª): el pósit');
  if (args.shots) await shotDuring('video-solo', async () => { await verb('usar', 'pantalla_comercial'); }, '¡COLCHONES SIESTATÓN!', 400);
  else await verb('usar', 'pantalla_comercial');
  ok(await logWho('¡COLCHONES SIESTATÓN! ¡DUERMA COMO NUNCA!') === 'pantalla_comercial' && await logHas('Tiene más iniciativa que yo.') === 1, 'Usar: el vídeo se pone solo');
  await verb('cerrar', 'pantalla_comercial');
  ok(await logHas('Se abre otro vídeo.') === 1, 'Cerrar: la X de un píxel');
  await setFlags({ rumor_teodoro_n: 1 });
  await verb('hablar', 'maripaz_remitido');
  ok((await flag('rumor_teodoro_n')) === 2, 'rumor C: Maripaz lo sube de 1 a 2 (E6 E307: sin «Lo compró en el 97. Por fax.»)');
  ok(await logHas('«Agobio, con Tilas Calmín».') === 1, 'saludo (1.ª vez)');
  // [guion3 t4] [P15] seis como mucho: «¿Me vende algo…?» → el gong; «La web va muy lenta.» → la abuela
  ok(JSON.stringify(await opts()) === JSON.stringify(['¿Qué vende Comercial?', '¿Me vende algo a mí?', 'La web va muy lenta.',
    '¿Usted se lee el periódico?', '¿Me patrocina la cena de Navidad?', 'Me voy.']), 'árbol M0 (§4.4; E3 B19; [P15]; [N4] el patrocinio de la cena, a seis)');
  // ENMIENDA E3 §4.3 B19: lee el periódico (nunca a Bruno) y el remate vuelve al eje
  await shot('e3-periodico-menu');
  if (args.shots) await shotDuring('e3-periodico', () => choose('¿Usted se lee el periódico?'), 'Para vender un hueco hay que leer lo de al lado.', 500);
  else await choose('¿Usted se lee el periódico?');
  ok(await logWho('De la cabecera a las esquelas. Para vender un hueco hay que leer lo de al lado.') === 'maripaz_remitido'
    && await logWho('Lo más leído es la fe de erratas. Y ahí no me dejan ni un anuncio por palabras.') === 'maripaz_remitido', 'E3 B19: «¿Usted se lee el periódico?»');
  ok(!(await opts()).includes('¿Usted se lee el periódico?'), 'E3 B19: la opción es `once`');
  await choose('La web va muy lenta.');
  ok(await logHas('Eso te lo arreglo con un pop-up, cariño.') === 1 && await logHas('mientras lo cierras, no te das cuenta') === 1, '«Eso te lo arreglo con un pop-up»');
  await choose('¿Qué vende Comercial?');
  ok(await logHas('Branded content: una noticia que es un anuncio, pero no lo dice.') === 1, 'branded content');
  await choose('¿Me vende algo a mí?');
  ok(await logHas('Ya lo has consumido. Son doce euros.') === 1, 'el paquete Gong');
  ok(!(await opts()).includes('La web va muy lenta.'), 'las opciones son `once`');
  await choose('Me voy.');
  ok(await logHas('Era una pregunta patrocinada.') === 1, 'despedida');
  await verb('hablar', 'maripaz_remitido');
  ok(await logHas('En la web eso se llama fidelización.') === 1, 'saludo (siguientes)');
  await R.closeDialog();
  await verb('empujar', 'maripaz_remitido');
  await verb('empujar', 'maripaz_remitido');
  ok(await logHas('se llama «interacción». Te la facturo.') === 1 && await logHas('tarifa plana') === 1 && (await flag('maripaz_empujon_n')) === 2, 'Empujar (1.ª con gong; 2.ª, tarifa plana)');
  await verb('usar', 'maripaz_remitido');
  ok(await logHas('Has hecho clic en un anuncio.') === 1, 'Usar: clic en un anuncio');
  await verb('usar', 'rollup_comercial');
  ok(await logHas('Ahora tú eres el anuncio, cariño. Te cobro el metro cuadrado.') === 1, 'roll-up con Maripaz');
  await verb('hablar', 'termometro_ventas');
  ok(await logHas('Cuando la noticia ocupe una línea. Vamos por dos.') === 1, 'termómetro con Maripaz');
  await give('correo_evaristo');
  await verb('dar', 'maripaz_remitido', 'correo_evaristo');
  ok(await logHas('Por él cobro lo pactado. Qué pena.') === 1, 'Dar correo_evaristo a Maripaz');
  await G(() => __game.takeItem ? __game.takeItem('correo_evaristo') : null);
  ok(await G(() => !__game.log.some(l => String(l.text).includes('(*'))), 'sin letra pequeña «(*…)»');

  step('Portátil de Tadeo: seis reenvíos (§3.6)');
  await G(() => __game.clearLog());
  for (let i = 0; i < 6; i++) await verb('mirar', 'portatil_tadeo');
  ok(await logHas('Ferretería Hermanos Tornillo') === 1 && await logHas('Propongo aplicarlo a las reuniones') === 1 && await logHas('Lo ha escrito una máquina.') === 0, 'reenvíos 5 y 6 ([C1] 20: sin «Es lo primero sensato que leo hoy…»)');
  ok(!(await flag('rep_15')), 'sin R15 antes de Brais');
  await setFlags({ ruben_encontrado: true });
  for (let i = 0; i < 4; i++) await verb('mirar', 'portatil_tadeo');
  ok((await flag('rep_15')) === true && await logHas('Tadeo no lo ha leído. Yo sí.') === 1 && await logHas('Me la apunto') === 0, 'R15 con Brais; sin «Me la apunto»');
  await setFlags({ ruben_encontrado: false });
  await shot('marketing');

  step('[P12] Fuera la silla 113; Acto II antes de D1');
  await G(() => __game.gotoRoom('pecera'));
  await G(() => __game.clearLog());
  await G(() => __game.gotoRoom('ecosistema'));
  ok(await logHas('Ya le he puesto un anuncio en el respaldo.') === 0, '[P12] la silla 113 se va con su micropuzle: Maripaz ya no la menciona');
  await setFlags({ acto_2_iniciado: true });
  await G(() => __game.gotoRoom('administracion'));
  await G(() => __game.gotoRoom('ecosistema'));
  ok((await inRoom('maripaz_remitido')) !== 'ecosistema', 'Acto II sin casilla_hueco: Maripaz no está en Marketing');
  await G(() => __game.clearLog());
  await verb('usar', 'rollup_comercial');
  await verb('hablar', 'termometro_ventas');
  ok(await G(() => !__game.log.some(l => l.who === 'maripaz_remitido')) && await logHas('Nadie me contrata.') === 1, 'sin Maripaz, contesta Bruno');
  await setFlags({ acto_2_iniciado: false });

  // ================================================================ SALA AMAZONAS · Acto I
  step('Sala Amazonas, Acto I: Mercados; L22, fechas de §8');
  await G(() => __game.gotoRoom('sala_amazonas'));
  for (const m of ['mercados_1', 'mercados_2', 'mercados_3']) ok((await inRoom(m)) === 'sala_amazonas', `${m} en la sala (actor)`);
  ok((await inRoom('maripaz_remitido')) !== 'sala_amazonas', 'Acto I: Maripaz no está en la Sala');
  await G(() => __game.clearLog());
  await verb('mirar', 'mercados_1');
  await verb('coger', 'mercados_2');
  await verb('mirar', 'orden_del_dia');
  await verb('mirar', 'gervasio_acta');
  ok(await logHas('Cuando empezó la reunión, era lampiño.') === 1 && await logHas('No se cogen. Cotizan.') === 1 && !(await logHas('Y a la baja.')), 'L22 y «No se cogen. Cotizan.» (E5 C63)');
  ok(await logHas('Nadie lo toca: dicen que muerde.') === 1 && await logHas('que ya lo tutea') === 1, 'orden del día y L23');
  ok(await G(() => !__game.log.some(l => /desde (marzo|2019)/i.test(l.text))), 'sin «desde marzo/2019»');

  // ================================================================ Acto II: reunión, Maripaz, estampida
  step('Acto II: reunión con Maripaz sentada en el planillo; «siguientes pasos» → «sin turno» → tele → estampida con anuncio (§4.3, E5 §2.1)');
  await setFlags({ acto_2_iniciado: true, aurora_conto_pasos: true, chaqueta_en_lector: true });
  await give('ficha_pagina_7');
  await G(() => __game.gotoRoom('pajarera'));
  await G(() => __game.gotoRoom('sala_amazonas'));
  ok((await inRoom('maripaz_remitido')) === 'sala_amazonas', 'Acto II: Maripaz en la Sala');
  // [C1] 17: la primera entrada del Acto II, con la reunión en marcha: suena sola (el saludo del árbol de Gervasio)
  ok(await logHas('Estamos en el punto tres. Desde marzo. Se está... se avanza.') === 1 && await logHas('Mientras, le vendo el punto tres a Mercados.') === 0
    && await logHas('¿Sigue siendo marzo?') === 1, '[C1] 17: al entrar, la reunión suena sola (Gervasio y Rogelio; la de Maripaz, al hablarle a Gervasio)');
  await G(() => __game.clearLog());
  await verb('mirar', 'maripaz_remitido');
  ok(await logHas('con una tableta llena de anuncios') === 1, 'Mirar Maripaz');
  await verb('hablar', 'maripaz_remitido');
  // [simplificación] Maripaz atiende aunque siga la reunión: pop-up y menú; su «Ahora no…» pasa a murmullo
  ok(!(await logHas('Le estoy vendiendo el orden del día a Mercados.')) && (await state()).dialog && (await state()).dialog.includes('Siestatón no ha confirmado la página 7.') && (await flag('maripaz_popup_n')) === 1,
    'antes de la estampida: Maripaz ya atiende (pop-up y menú)');
  ok(await G(() => { const d = __game.game.content.rooms.sala_amazonas.actors.find(a => a.id === 'maripaz_remitido'); return d.murmurs({ flag: (k) => __game.getFlag(k) }).includes('Ahora no. Le estoy vendiendo el orden del día a Mercados.'); }),
    '«Ahora no. Le estoy vendiendo el orden del día a Mercados.»: ahora es murmullo, mientras dura la reunión');
  await choose('Luego vuelvo.');
  // (la serie de pop-ups y la despedida se prueban abajo, tras la estampida: se deja como estaban)
  await G(() => { __game.setFlag('maripaz_popup_n', 0); delete __game.game.state.dialogs['despedida_oida:maripaz_sala.Luego vuelvo.']; __game.clearLog(); });
  await verb('empujar', 'maripaz_remitido');
  ok(await logHas('Si me mueves a mí, se mueve la página 7.') === 1, 'Empujar (mazo)');
  await verb('dar', 'maripaz_remitido', 'ficha_pagina_7');
  ok(await logHas('El hueco lo tengo yo, aquí debajo.') === 1, 'Dar la ficha');
  await verb('coger', 'planillo_bajo_maripaz');
  ok(await logHas('Es mío hasta que alguien llame a Siestatón.') === 1, 'Coger el planillo');
  await shot('sala-reunion');
  await verb('mirar', 'orden_del_dia');                   // E5 §2.1: el punto 3 (sala_amazonas_orden_visto)
  await verb('hablar', 'gervasio_acta');
  ok(await logHas('Seguimos en el punto tres. Se avanza.') === 1 && await logHas('Estamos en el punto tres') === 0, 'onStart de la reunión: ya oída al entrar ([C1] 17), «Seguimos en el punto tres. Se avanza.»');
  ok(await logHas('Siestatón se va a la web. Si la web publicara.') === 1 && await flag('maripaz_pide_web') === true, '[P14] con el CMS caído, Maripaz avisa: «Siestatón se va a la web. Si la web publicara.»');
  await choose('¿Quién tiene reservada la sala?');
  ok(await logHas('puede volver en cualquier momento') === 1, 'L24');
  // E5 §2.1: la pregunta a Gervasio ya no estampa: «sin turno»; la reenvía Gertrudis (aquí, por estado) y la tele estampa
  await choose('¿y cuáles son los siguientes pasos?');
  await G(() => __game.waitIdle());
  ok((await flag('sala_becario_sin_turno')) === true && !(await flag('reunion_terminada')) && await logHas('Los becarios no tienen turno. Pregunta la mesa... y los conectados.') === 1 && !(await state()).dialog,
    'E5: Gervasio «…y los conectados» (sala_becario_sin_turno, sin reunion_terminada, diálogo cerrado)');
  // E6 §2.3: la pregunta llega por la tele de la Sala (Hablar tele → «Buenas noches, Gertrudis.» → la pregunta)
  const estampida = async () => { await verb('hablar', 'tele_amazonas'); await choose('Buenas noches, Gertrudis.'); await choose('¿Y cuáles son los siguientes pasos?'); };
  if (args.shots) await shotDuring('estampida-anuncio', estampida, '¡Antes de salir, un anuncio de cinco segundos!', 700);
  else await estampida();
  await G(() => __game.waitIdle());
  ok((await flag('reunion_terminada')) === true, 'paso 28 (E6: Hablar tele → la pregunta, vía del anuncio en modo rápido) → reunion_terminada');
  ok(await logHas('¡Tengo doble prioridad!') === 1 && await logHas('¡Un momento! ¡Antes de salir, un anuncio de cinco segundos!') === 1, 'el anuncio de la estampida');
  ok(await G(() => { const a = __game.game.actors.maripaz_remitido; return !a.hold; }), 'Maripaz baja la tableta');
  for (const m of ['mercados_1', 'mercados_2', 'mercados_3']) ok((await inRoom(m)) !== 'sala_amazonas', `${m} ha huido`);
  ok(await logHas('¿Huir? Esta sala la tengo pagada hasta las nueve, cariño. La amortizo.') === 1, 'cierre: «¿Huir?… La amortizo.»');
  ok(await logHas('Liderazgo.') === 0, 'fuera L33');

  // ================================================================ pop-up y página 7
  step('El pop-up de la X menguante (§4.2.1) y la página 7 según Comercial (§4.2.2)');
  await G(() => __game.clearLog());
  {
    const { d } = await duranteDetalle(() => verb('hablar', 'maripaz_remitido'), { titulo: 'PUBLICIDAD', texto: 'La X mide un píxel.', esperaMs: 500, shotName: 'popup-1' });
    ok(d && d.cerrarX === 3 && !d.cuenta, 'pop-up 1: X de 3 px');
  }
  ok(await logHas('¿Dónde se cierra esto?') === 1 && await logHas('La semana pasada medía dos. Optimizamos.') === 1, 'pop-up 1: «Optimizamos.»');
  ok(JSON.stringify(await opts()) === JSON.stringify(['Siestatón no ha confirmado la página 7.', '¿Qué hace usted con el planillo?',
    '¿Y si la gente no quiere anuncios?', 'Luego vuelvo.']), 'árbol maripaz_sala (§4.3)');
  {
    const { d } = await duranteDetalle(() => choose('¿Qué hace usted con el planillo?'), { titulo: 'PÁGINA 7 · PROPUESTA DE COMERCIAL', texto: '¿La noticia?', esperaMs: 400, shotName: 'pagina7' });
    ok(!!d, 'plano detalle: PÁGINA 7 · PROPUESTA DE COMERCIAL');
  }
  ok(await logHas('Se ve demasiado. Por eso lleva pop-up.') === 1, '«Se ve demasiado. Por eso lleva pop-up.» ([P10])');
  await choose('¿Y si la gente no quiere anuncios?');
  ok(await logHas('No la encuentran.') === 1, '«No la encuentran.»');
  await choose('Luego vuelvo.');
  ok(await logHas('Si me cierras, vuelvo a aparecer.') === 1, 'despedida');
  {
    const { d } = await duranteDetalle(() => verb('hablar', 'maripaz_remitido'), { titulo: 'PUBLICIDAD', texto: 'Ahora la X es un punto.', esperaMs: 400, shotName: 'popup-2' });
    ok(d && d.cerrarX === 1, 'pop-up 2: la X es un punto (1 px)');
  }
  ok(await logHas('Un punto muy bien situado.') === 1, 'pop-up 2: «Un punto muy bien situado.»');
  ok(JSON.stringify(await opts()) === JSON.stringify(['Siestatón no ha confirmado la página 7.', 'Luego vuelvo.']), 'las `once` ya no salen');
  await choose('Luego vuelvo.');

  // ================================================================ D1
  step('D1 en la Sala: [P11] con la web caída, no hay duelo; con el CMS vivo, tres derrotas (pop-up con cuenta atrás) y victoria con el adhesivo y el rotulador (§4.3, §4.2.3)');
  await setFlags({ rep_08: true, rep_04: true, rep_11: true });
  {
    // [P11] el CMS es condición del HUECO: con la web caída, Maripaz se niega (no hay duelo)
    await G(() => { __game.game.state.flags.maripaz_popup_n = 3; __game.clearLog(); });
    await G(() => __game.skipText(true)); await verb('hablar', 'maripaz_remitido');
    await choose('Siestatón no ha confirmado la página 7.');
    ok(!(await state()).duel && await logHas('Aunque la web no publica desde las cuatro.') === 1 && await logHas('Arréglala y te lo pongo por escrito.') === 1, '[P11] con la web caída: «Aunque la web no publica desde las cuatro.» y sin duelo');
    await G(() => { __game.game.state.flags.maripaz_popup_n = 2; __game.setFlag('sala_amazonas_maripaz_exnovio', false); });
  }
  await setFlags({ cms_vivo: true });
  for (let n = 1; n <= 3; n++) {
    await G(() => __game.clearLog());
    if (n === 1) {
      const { d, extra } = await duranteDetalle(() => verb('hablar', 'maripaz_remitido'), { titulo: 'PUBLICIDAD', esperaMs: 1100, shotName: 'popup-3-cuenta',
        alAbrir: async () => { await page.mouse.click(480, 300); await page.waitForTimeout(120); return !!(await state()).detalle; } });
      ok(d && d.cerrarX === 0 && d.cuenta === 3000 && d.bloqueado, 'pop-up 3: sin X, «Podrá cerrar en 3», bloqueado');
      ok(extra === true, 'pop-up 3: un clic no lo cierra durante la cuenta atrás');
    } else {
      // crítica 3 · punto 12: en la revancha, sin pop-up (ni plano detalle) antes del menú
      const pn0 = await flag('maripaz_popup_n');
      await verb('hablar', 'maripaz_remitido');
      ok((await flag('maripaz_popup_n')) === pn0 && await logHas('Plano detalle: PUBLICIDAD') === 0, `revancha (${n}): sin pop-up`);
    }
    await choose('Siestatón no ha confirmado la página 7.');
    const st = await state();
    ok(st.duel && st.duel.id === 'maripaz', `D1 abierto (${n})`);
    if (n === 1) {
      ok(st.duel.attack === 'R08' && await logHas('¿Ocho meses sin confirmar?') === 1 && await logHas('...Ocho meses.') === 1 && await logHas('Es un exnovio.') === 0
        && await logHas('Te lo pongo por escrito. Con banner.') === 0, 'entrada desde el árbol (sin intro del duelo; [C1] 8: «¿Ocho meses sin confirmar?» / «...Ocho meses.», sin «exnovio»)');
      ok(st.duel.subject.includes('(contiene publicidad)'), 'asunto: «(contiene publicidad)»');
      // rediseño del duelo: el planteamiento («por escrito, con copia a todos», a un metro) solo la primera vez
      ok(await logHas('Eso, por escrito. Con copia a todos.') === 1 && await logHas('Estamos a un metro.') === 1
        && await logHas('Por eso. Lo que no está en copia no ha pasado.') === 1, 'planteamiento del D1 (la primera vez): las tres líneas');
      await shot('duelo-d1');
    } else {
      ok(await logHas('¿Llamar yo a Siestatón un viernes? Te lo pongo por escrito.') === 1 && !(await logHas('Con banner.')), `revancha (${n}): «…Te lo pongo por escrito.» (E6 X7: sin «Con banner.»)`);
      ok(await logHas('Estamos a un metro.') === 0 && await logHas('Con copia a todos.') === 0, `revancha (${n}): sin el planteamiento («Estamos a un metro.» no vuelve)`);
    }
    for (let i = 0; i < 3; i++) await pickWeak();
    await G(() => __game.waitIdle());
    ok((await flag('duel:maripaz:perdido_n')) === n, `perdido_n = ${n}`);
    ok(await logHas('«Cierre este anuncio para leer la respuesta».') === 1 && await logHas('Antes, un anuncio.') === 1, `derrota (${n})`);
    if (n === 3) ok(await logHas('tarifa de proximidad') === 1, '3.ª derrota: Maripaz a tres metros');
  }
  ok((await flag('maripaz_popup_n')) === 3, 'maripaz_popup_n = 3 (las revanchas no suman pop-up)');
  await G(() => __game.clearLog());
  await verb('hablar', 'maripaz_remitido');
  await choose('Siestatón no ha confirmado la página 7.');
  const ganar = () => R.playDuel(['R08', 'R04', 'R11', { objeto: 'ficha_pagina_7' }]);
  if (args.shots) await shotDuring('adhesivo-pegado', ganar, 'Hueco libre: veintitrés líneas. Impar, y sin faldón.', 2200, 90000);   // [C1] 5: el adhesivo, sin globo
  else await ganar();
  await G(() => __game.waitIdle());
  let st = await state();
  ok(st.flags.duelo_maripaz_ganado && st.flags.casilla_hueco && st.flags.bruno_con_banner, 'paso 26: duelo_maripaz_ganado, casilla_hueco, bruno_con_banner');
  ok(await logHas('¿Y si suelto la página y se queda en blanco? Un blanco no lo cobro.') === 1 && await logHas('Sellada por Aurora. Impar.') === 1, 'remate con la ficha ([simplificación]: el blanco que no cobra)');
  ok(await logHas('Siestatón, a la web. Allí caben en todas partes.') === 1 && await logHas('Impar, y sin faldón.') === 1, 'victoria (§4.3)');
  ok(await logHas('Tenías la espalda desaprovechada.') === 0 && await logHas('Y quitad el ronquido de la espera.') === 1, 'el adhesivo ([C1] 5: sin globo) y el ronquido');
  ok(await logHas('Estamos a un metro.') === 0, 'la victoria tras las revanchas, sin el planteamiento');
  ok(await G(() => { const g = __game.game; return g.spriteOf(g.player) === g.player.variants.con_banner; }), 'Bruno lleva el adhesivo (variante con_banner)');
  ok((await inRoom('maripaz_remitido')) !== 'sala_amazonas', 'Maripaz se va de la Sala');
  if (args.shots) {
    await G(() => __game.game.runScript(async (api) => { await api.walkTo(150, 128); api.face('left'); }, { label: 'test' }));
    await G(() => __game.waitIdle());
    await shot('adhesivo-perfil');
    await G(() => __game.game.runScript(async (api) => { api.face('up'); }, { label: 'test' }));
    await shot('adhesivo-espalda');
  }

  step('Marketing tras D1: comisión y Siestatón');
  await G(() => __game.gotoRoom('ecosistema'));
  ok((await inRoom('maripaz_remitido')) === 'ecosistema', 'tras D1, Maripaz vuelve a Marketing y Comercial');
  await G(() => __game.clearLog());
  await verb('hablar', 'maripaz_remitido');
  ok(await logHas('Mi becario favorito. Te debo una comisión.') === 1, 'saludo con duelo_maripaz_ganado');
  await choose('¿Qué tal con Siestatón?');
  ok(await logHas('Hasta en la X de cerrar.') === 1, '«¿Qué tal con Siestatón?»');
  await R.closeDialog();
  ok(await logHas('Era una pregunta patrocinada.') === 0, 'despedida oída solo la primera vez (E2 §7.2)');

  step('ENMIENDA E3 §4.4.1 · M1 «La lectora del inventario»: Dar la pieza a Maripaz (entera, otra vez, recortada)');
  await G(() => __game.clearLog());
  await give('pieza_opa');
  const M1A = 'Línea nueve: «Hidrovoltia, a por el Robledal». Quita el sueño. Siestatón.';
  const M1B = 'Y la conclusión vale un faldón entero. Que no te la recorten.';
  if (args.shots) await shotDuring('e3-m1-entera', () => verb('dar', 'maripaz_remitido', 'pieza_opa'), M1A, 500);
  else await verb('dar', 'maripaz_remitido', 'pieza_opa');
  ok(await logWho(M1A) === 'maripaz_remitido' && await logHas(M1B) === 1 && await logHas('¿Toda esta noticia sin un anuncio en medio?') === 0, 'M1, 1.ª vez: lee la pieza y la tasa');
  ok(await G(() => __game.state().inventory.includes('pieza_opa')), 'M1: la pieza no se consume');
  if (args.shots) await shotDuring('e3-m1-segunda', () => verb('dar', 'maripaz_remitido', 'pieza_opa'), '¿Toda esta noticia sin un anuncio en medio?', 500);
  else await verb('dar', 'maripaz_remitido', 'pieza_opa');
  ok(await logHas('¿Toda esta noticia sin un anuncio en medio? Se ve demasiado.') === 1 && await logHas(M1A) === 1, 'M1, 2.ª vez: vuelve a vender (eje)');
  await setFlags({ pieza_recortada: true });
  if (args.shots) await shotDuring('e3-m1-recortada', () => verb('dar', 'maripaz_remitido', 'pieza_opa'), 'Has quitado la conclusión.', 500);
  else await verb('dar', 'maripaz_remitido', 'pieza_opa');
  ok(await logWho('Has quitado la conclusión. Era mi hueco de cierre.') === 'maripaz_remitido' && !(await logHas('Lo daba por vendido.')), '[N15] [N17] M1, cortada: «Has quitado la conclusión. Era mi hueco de cierre.» (la corta Bruno)');
  ok(await G(() => !__game.log.some(l => /te leo|leyéndote|seis años/i.test(String(l.text)) && l.who === 'maripaz_remitido')), 'Maripaz no lee a Bruno');
  await setFlags({ pieza_recortada: false });
  await G(() => __game.takeItem ? __game.takeItem('pieza_opa') : null);

  // ================================================================ EVENTOS
  step('Eventos: [P12] la negativa del álbum y `once` de §7.6');
  await G(() => __game.gotoRoom('eventos'));
  ok((await inRoom('borja_engagement')) !== 'eventos', 'Borja no entra en Eventos');
  await setFlags({ ruben_encontrado: true, acto_3_iniciado: true });
  await G(() => __game.clearLog());
  await verb('hablar', 'pilar_escaleta');
  // [guion3 t4] [P15] en el Acto III las tres cadenas comparten un hueco: el ponente, luego los cinco minutos, luego la sala
  for (const t of ['¿Qué ha pedido el ponente?', '¿Y sin papel, cómo acreditas?', '¿Sabes que el plan es apagar la rotativa?', '¿Estás bien, Pilar?',
    '¿Cuántos eventos habéis empezado este año?', '¿Por qué no baja la cuenta atrás?']) await choose(t);
  await choose('¿Hay catering?');
  await choose('¿Me organizas la cena de Navidad?');                 // [N4] Navidad t2: al final de «Los cinco minutos»
  await choose('¿Para qué es el photocall?');
  const o = await opts();
  ok(!o.includes('¿Para qué es el photocall?') && !o.includes('¿Hay catering?'), 'photocall y catering, `once`');
  // [P12] el álbum ya no se presta: va a la trituradora (y el móvil de Borja ya no publica nada desde Marketing)
  if (args.shots) await shotDuring('eventos-negativa', async () => { await choose('¿Me prestas el álbum?'); }, 'Quien no se sienta no asiste.', 400);
  else await choose('¿Me prestas el álbum?');
  await G(() => __game.waitIdle());
  ok(await logWho('Hoy no. El ponente lo quiere en la trituradora. A las 21:00.') === 'pilar_escaleta' && await logHas('Quien no se sienta no asiste. Y lo que no asiste, se tritura.') === 1,
    '[P12] «¿Me prestas el álbum?»: la negativa (la trituradora, «quien no se sienta no asiste»)');
  ok(await logHas('Publicando:') === 0 && await logHas('¡Ese móvil!') === 0, '[P12] fuera el móvil de Borja en Eventos');
  ok((await flag('pilar_nego_album')) === true && !(await state()).inventory.includes('album_eventos'), '[P12] sin álbum (se salva con la silla 112)');
  await R.closeDialog().catch(() => {});

  // ================================================================ CLÍMAX
  step('Clímax: D4 con R16 y tres remates; Evaristo llama a la sala (§5.5)');
  await fresh();
  await setFlags({ ...ACTO3, ...D4_REPS, 'duel:inigo:floja': 2 });
  await give('ticket_n1', 'acta_reunion', 'correo_evaristo');
  await G(() => __game.clearLog());
  await enterClimax();
  ok((await flag('climax_entrada')) === true, 'climax_entrada');
  ok(await logHas('mi móvil y los relojes de la casa dicen lo mismo') === 0, 'fuera la coletilla de la hora (§7.2)');
  ok((await state()).duel.target === 5, 'D4: cinco aciertos (PUNTOS_D4 = 5)');
  {
    const pairs0 = await G(() => Object.fromEntries(__game.game.content.duels.pairs.map(p => [p.id, p.reply])));
    for (const pid of ['R10', 'R12']) { const s0 = await state(); await G(k => __game.chooseDialog(k), s0.dialog.indexOf(pairs0[pid])); }
    await choose('[Usar objeto]'); await G(() => __game.chooseItem('ticket_n1'));
    const s1 = await state(); await G(k => __game.chooseDialog(k), s1.dialog.indexOf(pairs0.R13));
  }
  st = await state();
  ok(st.dialog[st.duel.weakIndex] === '¿Y cuáles son los siguientes pasos?', 'la floja de D4: «¿Y cuáles son los siguientes pasos?»');
  await G(() => {
    const g = __game.game; window.__probe = [];
    if (!g.__speakOrig) g.__speakOrig = g.speak.bind(g);
    g.speak = (who, text, opts) => {
      const ger = g.actors.gervasio_acta, lec = g.actors.lector_medio;
      window.__probe.push({ who: (who && who.id) || who || (opts && opts.who), text, tag: opts && opts.tag, hud: !!g.hud, gervasioVisible: ger.visible,
        agachado: !!g.state.flags.sala_amazonas_gervasio_agachado,
        lector: { room: lec.room, visible: lec.visible, x: lec.x, caido: g.spriteOf(lec) === lec.variants.caido }, tele: g.getObjState('tele_amazonas', 'sala_amazonas').state });
      return g.__speakOrig(who, text, opts);
    };
  });
  await G(i => __game.chooseDialog(i), st.duel.weakIndex);
  let probe = await G(() => window.__probe);
  const p312 = probe.find(p => String(p.text).includes('Diapositiva 312'));
  ok(p312 && !p312.gervasioVisible && p312.agachado, 'Gervasio se agacha tras su sillón mientras Íñigo contesta');
  // resto: R05, remate B (acta), R16, remate C (primero un objeto equivocado; luego el correo)
  const pairs = await G(() => Object.fromEntries(__game.game.content.duels.pairs.map(p => [p.id, p.reply])));
  let probadoMal = false;
  for (let g = 0; g < 60; g++) {
    st = await state();
    if (!st.duel) break;
    if (!st.dialog && !st.pickItem) { await page.waitForTimeout(30); continue; }
    if (st.duel.phase === 'reply') await G(k => __game.chooseDialog(k), st.dialog.indexOf(pairs[st.duel.attack]));
    else if (st.duel.phase === 'finisher') {
      const want = st.duel.correctItem;
      if (want === 'correo_evaristo' && !probadoMal) {
        probadoMal = true;
        ok(await logHas('Cuarenta y ocho mil al mes. Firmado. Fin del hilo.') === 1, 'remate C: «Cuarenta y ocho mil al mes. Firmado. Fin del hilo.»');
        await choose('[Usar objeto]'); await G(() => __game.chooseItem('ticket_n1'));
        await G(() => __game.waitChoice());
        ok(await logHas('Eso ya me lo has enseñado. No escala dos veces.') === 1, 'remate C: objeto equivocado (ticket)');
        continue;
      }
      await choose('[Usar objeto]');
      if (want === 'correo_evaristo' && args.shots) {
        await G(() => __game.skipText(false));
        const pr = G(() => __game.chooseItem('correo_evaristo'));
        await esperaLog('Nos deben 191.808 euros.'); await page.waitForTimeout(500); await snap('evaristo-191808');
        await G(() => __game.skipText(true)); await pr;
      } else await G(id => __game.chooseItem(id), want);
    }
  }
  await G(() => __game.waitIdle());
  ok((await flag('duelo_inigo_ganado')) === true, 'D4 ganado con el tercer remate');
  probe = await G(() => window.__probe);
  const ev = probe.filter(p => p.who === 'evaristo_salvedad');
  ok(ev.length === 5 && ev.every(p => p.tag === 'CONTROLLING'), 'Evaristo, por el teléfono de conferencias (CONTROLLING), 5 líneas');
  ok(ev.every(p => !p.hud), 'el hilo del correo, oculto mientras habla Evaristo');
  ok(await logHas('Momento oportuno.') === 1 && await logHas('«48,000» son 48 euros.') === 1 && await logHas('Nos deben 191.808 euros.') === 1, 'remate C: la coma');
  ok(await logHas('¡Es formato internacional! ¡Lo entiende todo el mundo!') === 1 && await logWho('...Y ahorrar.') === 'lector_medio', 'Íñigo protesta; el Lector Medio: «...Y ahorrar.»');
  ok(await logHas('El mejor lector que he tenido.') === 1 && await logHas('Me da igual el acta') === 0, 'onWin de Íñigo en una línea (fase B (14))');
  const lec0 = ev[0] && ev[0].lector;
  ok(lec0 && lec0.room === 'sala_amazonas' && lec0.visible && !lec0.caido && lec0.x < 150, 'el Lector Medio, de pie junto a la pantalla (no preside)');
  await G(() => { window.__probe = []; });
  await shot('climax-antes-empujon');
  if (args.shots) await shotDuring('climax-empujon', async () => { await verb('empujar', 'lector_medio'); }, '¡Que lo mire el árbitro!');
  else await verb('empujar', 'lector_medio');
  await G(() => __game.waitIdle());
  probe = await G(() => window.__probe);
  await G(() => { const g = __game.game; if (g.__speakOrig) { g.speak = g.__speakOrig; delete g.__speakOrig; } });
  const cel = probe.filter(p => p.who === 'celestino' && p.tag === 'ENTRADA 1');   // (luego, el epílogo: otra escena)
  ok(cel.length === 2 && cel.every(p => p.tele === 'entrada_1' && p.lector.caido && p.lector.visible), 'el empujón se ve: Lector caído a la vista, Celestino por la tele');
  // [P11] Begoña cierra el clímax en cuatro líneas (fuera el taxi, el recorte a 35,52, el sello, el ministro y el atún de Brais)
  ok(await logHas('Factura de Optimal Brains. Cuarenta y ocho euros. Con coma.') === 1 && await logHas('treinta y cinco euros con cincuenta y dos') === 0 && await logHas('¿Un taxi?') === 0, '[P11] Begoña: la factura, con coma, sin el recorte');
  ok(await logHas('Es lo que me como en atún.') === 0 && await logHas('¿Con táper?') === 1 && await logHas('Con ticket.') === 1, 'Brais y Begoña: «¿Con táper?» «Con ticket.»');
  ok(await logHas('Tira, Teodoro.') === 1 && await logHas('Benita. Tira.') === 1, '[P11] «Tira, Teodoro.» y «Benita. Tira.»');
  ok(await logHas('Algo importante se nos acaba de escapar') === 0 && await logHas('Quedan ciento cincuenta y dos') === 0, 'fuera la frase críptica y la coletilla');
  ok((await flag('lector_derribado')) === true && (await flag('juego_terminado')) === true, 'empujón → final');

  step('Clímax sin el correo: el remate C no tiene callejón (retirarse)');
  await fresh();
  await setFlags({ ...ACTO3, ...D4_REPS });
  await give('ticket_n1', 'acta_reunion');
  await enterClimax();
  for (let g = 0; g < 60; g++) {
    st = await state();
    if (!st.duel) break;
    if (!st.dialog && !st.pickItem) { await page.waitForTimeout(30); continue; }
    if (st.duel.phase === 'reply') await G(k => __game.chooseDialog(k), st.dialog.indexOf(pairs[st.duel.attack]));
    else if (st.duel.phase === 'finisher') {
      if (st.duel.correctItem === 'correo_evaristo') { await choose('[Retirarse del hilo]'); continue; }
      await choose('[Usar objeto]'); await G(id => __game.chooseItem(id), st.duel.correctItem);
    }
  }
  await G(() => __game.waitIdle());
  st = await state();
  ok(!st.duel && st.lastDuel.result === 'retired' && !st.flags.duelo_inigo_ganado, 'sin correo: se retira; ni gana ni se bloquea');

  // ================================================================ D4 perdido: sin titular
  step('D4 perdido: línea de derrota y sin titular');
  await fresh();
  await setFlags({ ...ACTO3, ...D4_REPS, 'duel:inigo:floja': 0 });
  await give('ticket_n1', 'acta_reunion', 'correo_evaristo');
  await enterClimax();
  await G(() => __game.clearLog());
  for (let i = 0; i < 4; i++) await pickWeak();   // [simplificación] el D4 aguanta cuatro fallos
  await G(() => __game.waitIdle());
  st = await state();
  ok(!st.duel && st.lastDuel.result === 'lost', 'D4 perdido');
  ok(await logHas('Asignado a Vacante. Llama tú a la rotativa.') === 1, 'derrota §7.7');
  ok(await G(() => !__game.log.some(l => l.style === 'titular' || /BECARIO/.test(l.text))), 'sin titular en D4');
} catch (e) {
  failN++;
  console.log('\n  ✗ ERROR: ' + (e instanceof StepFail ? e.message : (e && e.stack || e)));
  const st = await state().catch(() => null);
  const log = await G(() => __game.log.slice(-10).map(l => `${l.who || '—'}: ${l.text}`)).catch(() => []);
  if (st) console.log(`    contexto: sala=${st.room} diálogo=${JSON.stringify(st.dialog)} duelo=${JSON.stringify(st.duel)}`);
  if (log.length) console.log('    últimas líneas:\n      ' + log.join('\n      '));
}

const gameErrors = await G(() => __game.errors.filter(e => !e.warn).map(e => e.msg || e.message || String(e))).catch(() => []);
ok(gameErrors.length === 0, 'sin errores del motor' + (gameErrors.length ? ': ' + JSON.stringify(gameErrors) : ''));
ok(consoleErrors.length === 0, 'sin errores de consola' + (consoleErrors.length ? ':\n    ' + consoleErrors.join('\n    ') : ''));
console.log(`\nCOMEDIA P4: ${pass} OK, ${failN} fallos`);
await browser.close();
server.close();
process.exit(failN ? 1 : 0);
