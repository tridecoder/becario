#!/usr/bin/env node
// CAPTURAS DEL ARTE (docs/ART_GUIDE.md): cada sala en sus estados principales, el reparto, un duelo, el móvil, el
// clímax, el epílogo en el Mesón y los planos detalle. Sin recorrer el juego: pone los flags de cada situación y entra.
//
//   node tools/capturas-arte.mjs [--solo=vestibulo,pecera,…,reparto,duelo,movil,climax,epilogo,insertos,resumen] [--escala=3]
//
// Salida en tools/shots/:
//   final-<sala>.png      la sala ENTERA (panorámica: las anchas, en tramos de 320 px seguidos) en cada estado, una
//                         debajo de otra con su rótulo; Bruno y los PNJ de ese estado en su sitio
//   final-reparto.png     todo el reparto en filas, con el nombre: de frente, de perfil andando y de espaldas, más las variantes
//   final-duelo.png       el D1 (Maripaz) en el menú de réplicas, con el marcador de cabezas
//   final-movil.png       el móvil con el retrato de quien llama (Evaristo, la abuela y uno sacado del sprite)
//   final-climax.png      el inserto de Teodoro al teléfono rojo («Benita. Tira.») sobre la Sala en el Acto III
//   final-epilogo.png     la cena del epílogo en el Mesón
//   final-insertos.png    los planos detalle (fax, foto y menú del Mesón, haba, regletero, Brais, Redacción a oscuras…)
//   final-resumen.png     una captura por sala (ImageMagick `montage`)
// Sale con 1 si hay errores de consola.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const S = Number(args.escala || 3);
const solo = args.solo ? String(args.solo).split(',') : null;
const hacer = (k) => !solo || solo.includes(k);
const shots = path.join(here, 'shots');
fs.mkdirSync(shots, { recursive: true });
const f = (n) => path.join(shots, n);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- situaciones (flags, Bruno, `pre` en la página)
const A1 = { intro_vista: true, torno_abierto: true };
const ACTO2 = { ...A1, inigo_presentado: true, chaqueta_cogida: true, acto_2_iniciado: true, cms_vivo: true };
const ACTO3 = { ...ACTO2, reunion_terminada: true, casilla_hueco: true, duelo_maripaz_ganado: true, acto_3_iniciado: true };
const SALAS = {
  vestibulo: [
    { n: 'a0 · inicio, torno cerrado', flags: { intro_vista: true }, p: [120, 124, 'right'] },
    { n: 'a1 · torno abierto', flags: A1, p: [180, 126, 'right'] },
    { n: 'a3 · Acto III', flags: ACTO3, p: [180, 126, 'right'] },
  ],
  pecera: [
    { n: 'a1 · Acto I', flags: A1, p: [200, 124, 'right'] },
    { n: 'a2 · Acto II', flags: ACTO2, p: [640, 124, 'right'] },
    { n: 'a3 · Acto III', flags: ACTO3, p: [1000, 124, 'left'] },
  ],
  office: [
    { n: 'a1', flags: A1, p: [70, 126, 'right'] },
    { n: 'a3 · Gervasio ante Gertrudis', flags: ACTO3, p: [70, 126, 'right'] },
  ],
  catacumba: [
    { n: 'a1', flags: A1, p: [190, 124, 'right'] },
    { n: 'a3 · el fax con papel', flags: { ...ACTO3, fax_con_papel: true }, p: [190, 124, 'right'] },
  ],
  pajarera: [
    { n: 'a1', flags: A1, p: [180, 124, 'right'] },
    { n: 'a2', flags: { ...ACTO2, reunion_terminada: true, chaqueta_en_lector: true }, p: [180, 124, 'right'] },
    { n: 'a3 · la Sala cerrada', flags: { ...ACTO3, casilla_firma: true }, p: [180, 124, 'right'] },
  ],
  administracion: [
    { n: 'a1', flags: A1, p: [120, 124, 'right'] },
    { n: 'a3', flags: ACTO3, p: [120, 124, 'right'] },
  ],
  sala_amazonas: [
    { n: 'a1 · la reunión', flags: A1, p: [60, 124, 'right'] },
    { n: 'a2 · la huida de Mercados', flags: { ...ACTO2, reunion_terminada: true, sala_amazonas_estampida: true }, p: [60, 124, 'right'] },
    { n: 'a3 · el clímax', flags: { ...ACTO3, sala_abierta: true, ruben_libre: true, duelo_inigo_ganado: true, chaqueta_en_lector: true }, p: [70, 124, 'right'] },
    { n: 'a3 · el Lector, caído', flags: { ...ACTO3, sala_abierta: true, ruben_libre: true, duelo_inigo_ganado: true, lector_derribado: true }, p: [60, 126, 'right'],
      pre: () => __game.game.runScript(async (api) => {
        api.placeActor('lector_medio', 'sala_amazonas', 137, 124, 'down');
        api.setState('botellines', 'tumbados'); api.setState('tele_amazonas', 'entrada_1'); api.setState('proyector', 'diapo_248');
      }) },
  ],
  cpd: [
    { n: 'a1', flags: A1, p: [120, 124, 'right'] },
    { n: 'a2 · la R-3', flags: ACTO2, p: [70, 126, 'right'] },
    { n: 'a3 · Brais en el armario', flags: { ...ACTO3, ruben_encontrado: true }, p: [150, 132, 'right'] },
    { n: 'a3 · Brais libre', flags: { ...ACTO3, ruben_encontrado: true, ruben_libre: true }, p: [120, 126, 'right'] },
  ],
  ecosistema: [
    { n: 'a1', flags: A1, p: [150, 124, 'right'] },
    { n: 'a2', flags: ACTO2, p: [250, 124, 'right'] },
    { n: 'a3 · el portátil cerrado, el roll-up enrollado', flags: { ...ACTO3, ecosistema_portatil_cerrado: true }, p: [260, 124, 'right'],
      pre: () => __game.game.runScript(async (api) => { api.setState('rollup_comercial', 'enrollado'); }) },
  ],
  eventos: [
    { n: 'a1', flags: { ...A1, inigo_presentado: true }, p: [240, 136, 'right'] },
    { n: 'a2', flags: ACTO2, p: [400, 124, 'right'] },
    { n: 'a3', flags: ACTO3, p: [150, 124, 'right'] },
  ],
  meson: [
    { n: 'inicio', flags: { intro_vista: true }, p: [244, 131, 'left'] },
    { n: 'epílogo', flags: { intro_vista: true, cena_patrocinada: true }, p: [244, 131, 'left'], pre: () => __game.game.runScript(async (api) => {
      api.setState('meson.roscon_cena', 'cortado'); api.setState('meson.jamon_ramirez', 'cabecera'); api.setState('meson.puerta_calle', 'abierta');
      for (const o of ['fardo_periodicos', 'jamon_ramirez', 'croquetas']) api.show('meson.' + o);
      api.hide('meson.foto_1998');
    }) },
  ],
};
// el reparto, en filas (id[:variante]); las presencias sin sprite (Custodia, Tadeo, el coro, el altavoz…) no salen
const FILAS = [
  ['bruno', 'bruno:con_banner', 'bruno:con_chaqueta', 'bruno:con_bufanda', 'celestino', 'celestino:sin_bufanda', 'yoli_tendencias', 'aurora_galerada', 'teodoro_cuerpodoce'],
  ['gervasio_acta', 'begona_triplicado', 'pilar_escaleta', 'maripaz_remitido', 'paco_ticket', 'inigo_sinergia', 'inigo_sinergia:walkie', 'ruben', 'ramirez'],
  ['leoncio_quesitos', 'anselmo_monolito', 'evaristo_salvedad', 'valentin_reticula', 'valentin_reticula:casco_fuera', 'mercados_1', 'mercados_2', 'mercados_3', 'abuela_remedios'],
  ['gertrudis', 'lector_medio', 'lector_medio:chaqueta', 'lector_medio:tamb3', 'lector_medio:cae2', 'lector_medio:caido'],
];

const server = createServer(path.resolve(here, '..'));
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const errors = [];
const hechas = [];

async function abrir(viewport = { width: 320 * S, height: 200 * S }) {
  const page = await browser.newPage({ viewport });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* */ } });
  await page.waitForFunction(() => !!window.__game);
  await page.evaluate(() => { __game.skipText(true); return __game.newGame(); });
  return page;
}
async function situar(page, room, sit) {
  await page.evaluate((F) => { for (const [k, v] of Object.entries(F)) __game.setFlag(k, v); }, sit.flags || {});
  await page.evaluate((r) => __game.gotoRoom(r), room);
  await page.evaluate(() => __game.waitIdle());
  for (let i = 0; i < 20; i++) { await page.evaluate(() => __game.skipSpeech()); await sleep(30); }
  await page.evaluate(() => __game.waitIdle());
  if (sit.pre) { await page.evaluate(sit.pre); await sleep(100); await page.evaluate(() => __game.waitIdle()); }
  await page.evaluate(() => __game.skipText(false));
  await page.evaluate(({ p }) => {
    const g = __game.game; g.speeches.length = 0; g.notices.length = 0;
    g.player.x = p[0]; g.player.y = p[1]; g.player.dir = p[2]; g.player.anim = 'idle'; g.player.path = [];
  }, { p: sit.p });
  await page.mouse.move(2, 2);
  await sleep(300);
}
/** La sala entera (panorámica, tramo a tramo) a escala S, como PNG en base64. */
const panoramica = (page) => page.evaluate((S) => {
  const g = __game.game, W = g.room.width;
  g.speeches.length = 0; g.notices.length = 0; g.shakeUntil = 0;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = 144;
  const c2 = document.createElement('canvas'); c2.width = 320; c2.height = 144;
  const x2 = c2.getContext('2d'); x2.imageSmoothingEnabled = false;
  const cam0 = g.camX;
  for (let x = 0; x < W; x += 320) {
    const cam = Math.min(x, W - 320); g.camX = cam;
    x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, 320, 144);
    g.renderRoom(x2);
    cv.getContext('2d').drawImage(c2, x - cam, 0, 320 - (x - cam), 144, x, 0, 320 - (x - cam), 144);
  }
  g.camX = cam0;
  const big = document.createElement('canvas'); big.width = W * S; big.height = 144 * S;
  const bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(cv, 0, 0, big.width, big.height);
  return big.toDataURL('image/png').split(',')[1];
}, S);
/** Apila PNG (base64) uno debajo de otro, cada uno con su rótulo. */
const apilar = (page, imgs) => page.evaluate(async (imgs) => {
  const L = await Promise.all(imgs.map(i => new Promise(res => { const im = new Image(); im.onload = () => res({ im, label: i.label }); im.src = 'data:image/png;base64,' + i.b64; })));
  const W = Math.max(...L.map(l => l.im.width)), H = L.reduce((s, l) => s + l.im.height + 30, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = '#16141f'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false;
  let y = 0; x.font = 'bold 20px monospace';
  for (const l of L) { x.fillStyle = '#f2d468'; x.fillText(l.label, 8, y + 22); y += 30; x.drawImage(l.im, 0, y); y += l.im.height; }
  return c.toDataURL('image/png').split(',')[1];
}, imgs);

// ---------------------------------------------------------------- salas
const portada = {};   // la primera captura de cada sala, para el resumen
for (const [room, sits] of Object.entries(SALAS)) {
  if (!hacer(room)) continue;
  const imgs = [];
  for (const sit of sits) {
    const page = await abrir();
    await situar(page, room, sit);
    imgs.push({ label: `${room} · ${sit.n}`, b64: await panoramica(page) });
    if (!portada[room]) {
      // para el resumen: la vista de juego (320×144) con Bruno en cuadro
      await page.evaluate(() => { __game.game.snapCamera(); });
      await sleep(200);
      const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 320 * S, height: 144 * S } });
      portada[room] = f(`.final-portada-${room}.png`); fs.writeFileSync(portada[room], shot);
    }
    await page.close();
  }
  const page = await abrir({ width: 400, height: 300 });
  fs.writeFileSync(f(`final-${room}.png`), Buffer.from(await apilar(page, imgs), 'base64'));
  await page.close();
  hechas.push(`final-${room}.png`);
}

// ---------------------------------------------------------------- reparto
if (hacer('reparto')) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + 'tools/serve.mjs');
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas>
<script type="module">
  import actors from '${base}content/actors.js';
  import { getFrame } from '${base}engine/sprites.js';
  import { munecoLimpio } from '${base}engine/muneco-limpio.js';
  import { drawText, measure } from '${base}engine/font.js';
  const S = ${S}, FILAS = ${JSON.stringify(FILAS)};
  const CW = 62, RH = 112, W = 9 * CW + 8, H = FILAS.length * RH + 6;
  const c = document.getElementById('c'); c.width = W * S; c.height = H * S;
  const low = document.createElement('canvas'); low.width = W; low.height = H;
  const g = low.getContext('2d');
  g.fillStyle = '#8c8a86'; g.fillRect(0, 0, W, H);                          // fondo neutro
  const put = (sp, anim, dir, fr, fx, fy) => {
    const { canvas, flip } = getFrame(sp, anim, dir, fr);
    const dx = Math.round(fx - (sp.ox + 1)), dy = Math.round(fy - (sp.oy + 1));
    if (flip) { g.save(); g.translate(fx * 2, 0); g.scale(-1, 1); g.drawImage(canvas, dx, dy); g.restore(); } else g.drawImage(canvas, dx, dy);
  };
  FILAS.forEach((fila, j) => {
    const y0 = 4 + j * RH;
    g.fillStyle = '#7c7a76'; g.fillRect(0, y0 + RH - 2, W, 1);
    fila.forEach((key, i) => {
      const [id, vk] = key.split(':'), def = actors[id];
      if (!def) return;
      const vd = vk ? (def.variants || {})[vk] : null;
      const sp = vd ? (vd.sprite || munecoLimpio({ ...(def.doll || {}), ...(vd.doll || {}) })) : (def.sprite || munecoLimpio(def.doll || {}));
      const fx = 4 + i * CW + (CW >> 1), fy = y0 + 84;
      const multi = (sp.dirs || ['down']).length > 1;
      if (multi) { put(sp, 'idle', 'down', 0, fx - 14, fy); put(sp, 'walk', 'right', 1, fx + 2, fy); put(sp, 'idle', 'up', 0, fx + 16, fy); }
      else put(sp, 'idle', 'down', 0, fx, fy);
      const name = def.name.split(' ')[0], w = measure(name);
      drawText(g, name, Math.round(fx - w / 2), fy + 4, def.color || '#fff');
      if (vk) { const w2 = measure(vk); drawText(g, vk, Math.round(fx - w2 / 2), fy + 14, '#202020'); }
    });
  });
  const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false; cg.drawImage(low, 0, 0, W * S, H * S);
  window.__done = { W: W * S, H: H * S };
</script></body></html>`);
  await page.waitForFunction(() => window.__done, null, { timeout: 15000 }).catch(() => {});
  const done = await page.evaluate(() => window.__done);
  if (!done) errors.push('reparto: no se dibujó');
  else { await page.setViewportSize({ width: done.W, height: done.H }); await page.locator('#c').screenshot({ path: f('final-reparto.png') }); hechas.push('final-reparto.png'); }
  await page.close();
}

// ---------------------------------------------------------------- un duelo (D1, Maripaz, en el menú de réplicas)
const ACTO2D = { ...A1, inigo_presentado: true, chaqueta_en_lector: true, silla_libre: true, acto_2_iniciado: true,
  aurora_conto_pasos: true, sala_amazonas_orden_visto: true, sala_becario_sin_turno: true, reunion_terminada: true, maripaz_popup_n: 3,
  cms_vivo: true, rep_08: true, rep_04: true, rep_11: true, rep_14: true, rep_01: true };
const until = async (page, fn, ms = 30000, saltar = true) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (saltar) await page.evaluate(() => __game.skipSpeech()); if (await page.evaluate(fn)) return true; await sleep(40); } return false; };
if (hacer('duelo')) {
  const page = await abrir();
  await page.evaluate((F) => { for (const [k, v] of Object.entries(F)) __game.setFlag(k, v); __game.giveItem('ficha_pagina_7'); }, ACTO2D);
  await page.evaluate(() => __game.gotoRoom('sala_amazonas'));
  await page.evaluate(() => { const p = __game.game.player; p.x = 94; p.y = 124; p.dir = 'right'; __game.skipText(false); });
  page.evaluate(() => { __game.game.runScript(api => api.dialog('maripaz_sala'), { label: 'd1' }); }).catch(() => {});
  await until(page, () => !!__game.game.choice, 8000, false);
  await sleep(400);
  await page.evaluate(() => { const g = __game.game, k = g.choice.options.findIndex(o => o.startsWith('Siestatón')); g.choice.resolve(k); });
  if (!await until(page, () => { const g = __game.game; return !!(g.choice && g.duelInfo && g.duelInfo.phase === 'reply' && !g.duelInfo.escribiendo); }, 40000)) errors.push('duelo: no llegó al menú');
  await page.mouse.move(2, 2);
  await sleep(600);
  await page.screenshot({ path: f('final-duelo.png') });
  await page.close();
  hechas.push('final-duelo.png');
}

// ---------------------------------------------------------------- el móvil: Evaristo, la abuela y Celestino (del sprite)
if (hacer('movil')) {
  const page = await abrir();
  const tomar = async (caller, label) => {
    await page.evaluate(() => __game.gotoRoom('catacumba'));
    await page.evaluate(() => { const p = __game.game.player; p.x = 70; p.y = 124; p.dir = 'right'; __game.skipText(false); });
    page.evaluate(({ caller, label }) => __game.game.runScript(async (api) => { await api.phone.open({ caller, label }); await api.phone.say('...Una cosita.'); }, { label: 'movil' }), { caller, label }).catch(() => {});
    await sleep(2600);
    const b = await page.screenshot();
    await page.evaluate(() => { __game.game.phone = null; __game.skipSpeech(); });
    return b;
  };
  const bufs = [await tomar('evaristo_salvedad', 'Evaristo'), await tomar('abuela_remedios', 'Abuela'), await tomar('celestino', 'Celestino')];
  const tmp = bufs.map((buf, i) => { const p = f(`.movil-${i}.png`); fs.writeFileSync(p, buf); return p; });
  try { execFileSync('montage', [...tmp, '-tile', '3x1', '-geometry', '+6+6', '-background', '#202028', f('final-movil.png')]); }
  catch (e) { fs.copyFileSync(tmp[0], f('final-movil.png')); }
  tmp.forEach(p => fs.rmSync(p, { force: true }));
  await page.close();
  hechas.push('final-movil.png');
}

// ---------------------------------------------------------------- el clímax: el inserto de Teodoro, «Benita. Tira.»
if (hacer('climax')) {
  const page = await abrir();
  await situar(page, 'sala_amazonas', SALAS.sala_amazonas[2]);
  await page.evaluate(() => __game.game.runScript(async (api) => {
    const m = await import('/content/escenas/climax.js');
    if (m.insertoTeodoro) api.game.hud = m.insertoTeodoro(api.game);
  }));
  const tiene = await page.evaluate(() => !!__game.game.hud);
  if (!tiene) errors.push('clímax: content/escenas/climax.js no exporta insertoTeodoro (para la captura)');
  await page.evaluate(() => { __game.game.snapCamera(); });
  await sleep(700);
  await page.screenshot({ path: f('final-climax.png') });
  await page.close();
  hechas.push('final-climax.png');
}

// ---------------------------------------------------------------- el epílogo en el Mesón (con todos a la mesa)
if (hacer('epilogo')) {
  const page = await abrir();
  await situar(page, 'meson', SALAS.meson[1]);
  await page.evaluate(async () => {
    const { SITIOS } = await import('/content/rooms/art/meson.art.js');
    await __game.game.runScript(async (api) => {
      api.placeActor('ruben', 'meson', SITIOS.ruben[0], SITIOS.ruben[1], SITIOS.ruben[2]); api.show('ruben'); api.pose('ruben', 'tras_mesa');
      api.placeActor('bruno', 'meson', SITIOS.bruno_sentado[0], SITIOS.bruno_sentado[1], SITIOS.bruno_sentado[2]); api.pose('bruno', 'sentado');
      api.placeActor('celestino', 'meson', SITIOS.celestino[0], SITIOS.celestino[1], SITIOS.celestino[2]); api.show('celestino'); api.vestir('celestino', 'sin_bufanda');
      api.placeActor('inigo_sinergia', 'meson', SITIOS.visita[0], SITIOS.visita[1], SITIOS.visita[2]); api.show('inigo_sinergia');
      api.vestir('bruno', 'con_bufanda');
    });
  });
  await page.evaluate(() => { __game.game.snapCamera(); });
  await sleep(500);
  await page.screenshot({ path: f('final-epilogo.png') });
  await page.close();
  hechas.push('final-epilogo.png');
}

// ---------------------------------------------------------------- planos detalle (cada uno en su marco, como en el juego)
if (hacer('insertos')) {
  const page = await abrir();
  await page.evaluate(() => __game.gotoRoom('catacumba'));
  const piezas = await page.evaluate(async () => {
    const meson = await import('/content/rooms/art/meson.art.js');
    const cpd = await import('/content/rooms/art/cpd.art.js');
    const eco = await import('/content/rooms/art/ecosistema.art.js');
    const sala = await import('/content/rooms/art/sala_amazonas.art.js');
    const cat = (await import('/content/rooms/art/catacumba.art.js')).default;
    const P = [
      ['fax (catacumba)', 244, 104, (g, r, t) => cat.insertoFax(g, r, t, { manos: true, tecleando: true, pantalla: '20:59 RECIBIENDO', colgando: true })],
      ['menú del Mesón', 132, 96, (g, r) => meson.detalleMenu(g, r, true)],
      ['foto de 1998', 150, 96, (g, r) => meson.detalleFoto(g, r)],
      ['el haba', 150, 70, (g, r) => meson.detalleHaba(g, r)],
      ['Brais en el armario 27', 160, 100, (g, r, t) => cpd.primerPlanoRuben(g, r, t)],
      ['regletero', 200, 100, (g, r, t) => cpd.planoRegletero(g, r, t, { r3: true })],
      ['Redacción a oscuras', 244, 98, (g, r, t) => cpd.planoRedaccionOscuras(g, r, t, {})],
      ['portada de Comercial', 180, 90, (g, r, t) => eco.portadaComercial(g, r, t)],
      ['anuncio intersticial', 280, 104, (g, r, t) => eco.interstitialComercial(g, r, t)],
      ['página 7 de Comercial', 200, 100, (g, r, t) => sala.paginaComercial(g, r, t)],
      ['página 7 con el pop-up', 200, 100, (g, r, t) => sala.paginaPopup(g, r, t + 900)],
      ['pop-up', 200, 100, (g, r, t) => sala.popupComercial(g, r, t)],
      ['atrezo (Sala)', 200, 100, (g, r, t) => sala.detalleAtrezo(g, r, t)],
    ];
    const out = [];
    for (const [n, w, h, fn] of P) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      try { fn(g, { x: 0, y: 0, w, h }, 1234); } catch (e) { out.push({ n, err: e.message }); continue; }
      out.push({ n, b64: c.toDataURL('image/png').split(',')[1] });
    }
    return out;
  });
  const imgs = [];
  for (const p of piezas) { if (p.err) errors.push(`inserto «${p.n}»: ${p.err}`); else imgs.push({ label: p.n, b64: p.b64 }); }
  const b64 = await page.evaluate(async ({ imgs, S }) => {
    const L = await Promise.all(imgs.map(i => new Promise(res => { const im = new Image(); im.onload = () => res({ im, label: i.label }); im.src = 'data:image/png;base64,' + i.b64; })));
    const COLS = 3, cw = 290 * S, ch = 120 * S;
    const c = document.createElement('canvas'); c.width = COLS * cw; c.height = Math.ceil(L.length / COLS) * ch;
    const x = c.getContext('2d'); x.fillStyle = '#16141f'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.font = 'bold 20px monospace';
    L.forEach((l, i) => { const cx = (i % COLS) * cw, cy = Math.floor(i / COLS) * ch; x.fillStyle = '#f2d468'; x.fillText(l.label, cx + 8, cy + 22); x.drawImage(l.im, cx + 8, cy + 30, l.im.width * S, l.im.height * S); });
    return c.toDataURL('image/png').split(',')[1];
  }, { imgs, S: 2 });
  fs.writeFileSync(f('final-insertos.png'), Buffer.from(b64, 'base64'));
  await page.close();
  hechas.push('final-insertos.png');
}

// ---------------------------------------------------------------- resumen: una captura por sala
if (hacer('resumen') && Object.keys(portada).length) {
  const files = Object.entries(portada).map(([, p]) => p);
  try {
    execFileSync('montage', [...Object.entries(portada).flatMap(([room, p]) => ['-label', room, p]), '-tile', '3x', '-geometry', '+8+8', '-pointsize', '28',
      '-background', '#202028', '-fill', '#f2d468', f('final-resumen.png')]);
    hechas.push('final-resumen.png');
  } catch (e) { errors.push('montage: ' + e.message.split('\n')[0]); }
  files.forEach(p => fs.rmSync(p, { force: true }));
}

console.log('Guardado en ' + shots + ': ' + hechas.join(', '));
if (errors.length) console.log('Errores:\n  ' + errors.join('\n  '));
await browser.close();
server.close();
process.exit(errors.length ? 1 : 0);
