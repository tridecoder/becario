// Sprite system + "paper-doll" procedural character generator.
// A sprite definition is a plain object:
//   { w, h, ox, oy,                     // frame size and origin (feet) inside the frame
//     anims: { idle:{frames,fps}, walk:{frames,fps}, talk:{frames,fps}, ... },
//     dirs: ['down','up','right'],      // directions drawn; 'left' mirrors 'right' when mirrorLeft
//     mirrorLeft: true, outline: '#140e1a' | null,
//     draw(ctx, anim, dir, frame) }     // draws one frame at local coords 0..w,0..h
// The engine caches every frame in a canvas (with optional 1px outline) — see getFrame().

const frameCache = new WeakMap();

function outlineCanvas(src, color) {
  const w = src.width, h = src.height;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const id = src.getContext('2d').getImageData(0, 0, w, h);
  const d = id.data;
  const out = g.createImageData(w, h);
  const o = out.data;
  const n = parseInt(color.slice(1), 16);
  const R = (n >> 16) & 255, G = (n >> 8) & 255, B = n & 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] > 0) { o[i] = d[i]; o[i + 1] = d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = 255; continue; }
    let near = false;
    for (let k = 0; k < 4 && !near; k++) {
      const nx = x + [1, -1, 0, 0][k], ny = y + [0, 0, 1, -1][k];
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && d[(ny * w + nx) * 4 + 3] > 0) near = true;
    }
    if (near) { o[i] = R; o[i + 1] = G; o[i + 2] = B; o[i + 3] = 255; }
  }
  g.putImageData(out, 0, 0);
  return c;
}

/** Get a cached canvas for a sprite frame. Returns {canvas, flip}. */
export function getFrame(sprite, anim, dir, frame) {
  let m = frameCache.get(sprite);
  if (!m) { m = new Map(); frameCache.set(sprite, m); }
  const anims = sprite.anims || {};
  if (!anims[anim]) anim = anims.idle ? 'idle' : Object.keys(anims)[0];
  const nf = (anims[anim] && anims[anim].frames) || 1;
  frame = ((frame % nf) + nf) % nf;
  const dirs = sprite.dirs || ['down', 'up', 'right'];
  let flip = false, d = dir;
  if (!dirs.includes(d)) {
    if (d === 'left' && sprite.mirrorLeft !== false && dirs.includes('right')) { d = 'right'; flip = true; }
    else if (d === 'right' && dirs.includes('left')) { d = 'left'; flip = true; }
    else if ((d === 'up' || d === 'down') && dirs.includes('right')) d = 'right';
    else d = dirs[0];
  }
  const key = anim + '|' + d + '|' + frame;
  let c = m.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = sprite.w + 2; c.height = sprite.h + 2;
    const g = c.getContext('2d');
    g.save(); g.translate(1, 1);
    try { sprite.draw(g, anim, d, frame); } catch (e) { console.error('[sprite] draw error', e); g.fillStyle = '#f0f'; g.fillRect(0, 0, sprite.w, sprite.h); }
    g.restore();
    if (sprite.outline !== null) c = outlineCanvas(c, sprite.outline || '#140e1a');
    m.set(key, c);
  }
  return { canvas: c, flip };
}

// ---------------------------------------------------------------- paper doll

/**
 * Helper for authors: build a custom sprite from a single draw function.
 * defineSprite({ w, h, ox, oy, anims, dirs, draw(ctx, anim, dir, frame) })
 */
export function defineSprite(def) {
  return {
    ox: def.w >> 1, oy: def.h - 1, anims: { idle: { frames: 1, fps: 0 } }, dirs: ['down'], mirrorLeft: true,
    headY: 0, ...def,
  };
}
