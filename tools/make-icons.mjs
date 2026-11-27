#!/usr/bin/env node
// Iconos de la web app (180 apple-touch-icon, 192 y 512 del manifest). ÚNICA excepción a «no hay imágenes»: se generan
// con el propio código de dibujo del juego (el sprite de Bruno y el cartel rojo del título), a 64x64 px
// «virtuales» escalados sin suavizado. Uso: node tools/make-icons.mjs  → icons/icon-{180,192,512}.png
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..', 'icons');
fs.mkdirSync(outDir, { recursive: true });
const server = createServer(path.resolve(here, '..'));
await new Promise(r => server.listen(0, r));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction(() => !!window.__game);
const urls = await page.evaluate(async () => {
  const D = await import('./engine/draw.js');
  const { getFrame } = await import('./engine/sprites.js');
  const { munecoLimpio } = await import('./engine/muneco-limpio.js');
  const { drawText } = await import('./engine/font.js');
  const { micro } = await import('./content/lib/kit.js');
  const { rect, hline, poly, glow } = D;
  const N = 64;
  const c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  // fondo: el cartel del título (content/titulo.js): rojo con rayos, una hoja de papel y la cinta negra con BECARIO
  rect(g, 0, 0, N, N, '#d84a30');
  for (let k = 0; k < 14; k += 2) {
    const a0 = k / 14 * Math.PI * 2, a1 = (k + 1) / 14 * Math.PI * 2;
    poly(g, [[32, 30], [32 + Math.cos(a0) * 90, 30 + Math.sin(a0) * 90], [32 + Math.cos(a1) * 90, 30 + Math.sin(a1) * 90]], '#b83a24');
  }
  rect(g, 9, 8, 50, 9, '#1a0606'); rect(g, 7, 6, 50, 9, '#1a1210');
  micro(g, 'BECARIO', 32, 8, '#fff4d8', { align: 'center', registrar: false });
  // Bruno (el sprite del juego): cabeza y hombros a doble tamaño, en el centro de la portada
  const def = __game.game.content.actors.bruno;
  const fr = getFrame(def.sprite || munecoLimpio(def.doll), 'idle', 'down', 0).canvas;
  const d = fr.getContext('2d').getImageData(0, 0, fr.width, fr.height).data;
  let top = fr.height, minX = fr.width, maxX = 0;
  for (let y = 0; y < fr.height; y++) for (let x = 0; x < fr.width; x++) if (d[(y * fr.width + x) * 4 + 3] > 0) { top = Math.min(top, y); minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  const cw = maxX - minX + 1, ch = 22;
  g.drawImage(fr, minX, top, cw, ch, Math.round(32 - cw), 16, cw * 2, ch * 2);
  // la banda negra del menú del cartel
  rect(g, 0, 50, N, 14, '#140c0a'); hline(g, 0, 50, N, '#fff4d8'); hline(g, 0, 52, N, '#d84a30');
  drawText(g, 'elincontable.es', 32, 53, '#fff4d8', { align: 'center', outline: null });
  glow(g, 32, 30, 30, 26, '#ffe2a0', 0.06, 3);
  const out = {};
  for (const size of [180, 192, 512]) {
    const o = document.createElement('canvas'); o.width = size; o.height = size;
    const og = o.getContext('2d'); og.imageSmoothingEnabled = false;
    og.fillStyle = '#000'; og.fillRect(0, 0, size, size);
    og.drawImage(c, 0, 0, N, N, 0, 0, size, size);     // vecino más próximo: píxeles gordos, sin borde negro
    out[size] = o.toDataURL('image/png');
  }
  return out;
});
for (const [size, url] of Object.entries(urls)) {
  const f = path.join(outDir, `icon-${size}.png`);
  fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  console.log('Guardado:', f);
}
await browser.close();
server.close();
