// GENERADOR DE MUÑECOS de silueta propia (el estilo del juego, docs/ART_GUIDE.md §6). El motor lo llama con el `doll`
// de cada actor (content/actors.js) y de cada variante (`{ ...doll, ...variante.doll }`). Contrato de sprite de
// engine/sprites.js (w, h, ox, oy, headY, hipY, legLen, handY, handX, anims idle/walk/talk/reach, dirs down/up/right),
// así que andar, hablar, alcanzar, sentarse (engine/pose.js) y sostener (api.sostener) funcionan con él. Además:
// `cabeza` (dónde está la cara en el lienzo: el marcador del duelo y el retrato del móvil la recortan de ahí).
//   · cabeza GRANDE y expresiva (por defecto 12×14 px): ojos de 2×2, cejas de 3 px con gesto, boca de 4;
//   · colores PLANOS: un tono base y UNA sombra (sin brillos ni tramas); el contorno oscuro lo pone getFrame;
//   · silueta por parámetros: `alto` (factor de piernas y tronco), `hombros` y `cintura` en píxeles, `cabeza` [w, h];
//   · rasgos exagerados: peinados con volumen, gafas grandes, barba larga, visera, mochila, manta, mazo…
// Prendas y atrezo: coat, jacket, vest, shirt, skirt, tie, glasses, hairStyle, badge, backpack, suspenders, manta, scarf,
// hood, neckphones, prop… (lista completa con sus valores por defecto, en `P`).
import { shade, mix } from './draw.js';

export function munecoLimpio(p = {}) {
  const P = {
    skin: '#e8b48c', hair: '#3a2418', hairStyle: 'short', eyes: '#140e1a',
    shirt: '#d8d4c8', jacket: null, vest: null, coat: null, pants: '#3a3f58', shoes: '#2a1c18', skirt: null,
    tie: null, glasses: null, glassesColor: '#1a1418', glassesChain: null, glassesTape: null, beard: null, mustache: false,
    hat: null, hatColor: '#2aa050', badge: null, backpack: null, suspenders: null, manta: null, cuffs: null, scarf: null,
    scarfStripe: null, hood: null, neckphones: null, eyebags: false, crumbs: null, keys: null, prop: null, propColor: null,
    pocketItem: null, pocketKind: 'pen', hairPencil: null, hairStreak: null, headset: null, earrings: null, lipstick: null,
    sleeves: 'long', emblem: null, backSign: null, backSignBorder: '#c83030', beltRadio: null, mitones: null,
    epaulettes: null, armbands: null, badges: 0, headphones: null, earpiece: null, loupe: null, tieDots: null,
    bracelets: null, pencil: false, pencilColor: '#c03030', delantal: null, manchas: null, capBand: '#e0b840',
    tartan: null, dots: null,
    // propios del estilo limpio
    alto: 1, hombros: 13, cintura: 11, cabeza: [12, 14], cejas: 'normal', nariz: 'normal', barriga: 0,
    parka: false,            // abrigo CERRADO tipo parka (Bruno): cuello alzado, cremallera, mangas separadas del cuerpo
    ...p,
  };
  const W = 40, H = 78, cx = 20, feetY = H - 1;
  const legLen = Math.round(18 * P.alto);
  const torsoLen = Math.round(15 * P.alto);
  const [HW, HH] = P.cabeza;
  const waist = feetY - 2 - legLen;          // fila del cinturón (la primera de pierna es waist + 1)
  const top = waist - torsoLen;              // fila de los hombros
  const headTop = top - 1 - HH;
  const sw = P.hombros, ww = P.cintura;
  const sideW = Math.max(8, Math.round((sw + ww) / 2.6));
  const two = c => (c ? [c, shade(c, -0.32)] : null);          // [base, sombra]: un solo tono de sombra
  const skin = two(P.skin), hair = two(P.hair);
  const coat = two(P.coat), jacket = two(P.jacket), vest = two(P.vest), shirt = two(P.shirt);
  const pants = two(P.pants), shoes = two(P.shoes), skirt = two(P.skirt);
  const outer = coat || jacket;                 // lo que hace de manga
  const body = coat || jacket || vest || shirt; // lo que se ve en el tronco
  const sleeve = outer || shirt;
  const sleeveShort = !outer && P.sleeves === 'short';
  const coatLen = coat ? Math.round(legLen * (P.parka ? 0.42 : 0.55)) : 0;
  const parka = !!(coat && P.parka);
  const pk = parka ? shade(P.coat, -0.5) : null;            // la costura/cremallera de la parka (más oscura que la sombra)
  const handC = (side) => (P.mitones ? (side < 0 ? P.mitones : shade(P.mitones, -0.3)) : (side < 0 ? skin[0] : skin[1]));
  const lip = P.lipstick || shade(P.skin, -0.42);

  let g;
  const R = (x, y, w, h, c) => { if (w > 0 && h > 0 && c) { g.fillStyle = c; g.fillRect(x, y, w, h); } };
  const D = (x, y, c) => R(x, y, 1, 1, c);

  // ------------------------------------------------------------------ cabeza de frente / de espaldas
  const inset = (r, n) => (r === 0 ? 3 : r === 1 ? 1 : r === n - 1 ? 3 : r === n - 2 ? 2 : r === n - 3 ? 1 : 0);
  function headShape(L, w, n, c, sh) {
    for (let r = 0; r < n; r++) { const i = inset(r, n); R(L + i, headTop + r, w - 2 * i, 1, c); D(L + w - 1 - i, headTop + r, sh); }
  }
  function headFront(back, anim, frame) {
    const L = cx - (HW >> 1), y = headTop;
    R(cx - 2, top - 2, 4, 2, skin[1]);                                       // cuello
    R(L - 1, y + 6, 1, 3, skin[0]); R(L + HW, y + 6, 1, 3, skin[1]);         // orejas
    headShape(L, HW, HH, skin[0], skin[1]);
    if (!back) face(L, y, anim, frame);
    hairFront(L, y, back);
    if (!back) glassesFront(L, y);
    hatFront(L, y, back);
    if (P.headset) { const c = P.headset; R(L - 1, y - 2, HW + 2, 1, c); R(L - 2, y - 1, 1, 8, c); R(L - 3, y + 6, 2, 3, c); if (!back) { R(L - 1, y + 9, 1, 1, c); R(L, y + 10, 3, 1, c); D(L + 3, y + 10, '#e04030'); } }
    if (P.earrings) { D(L - 1, y + 9, P.earrings); D(L + HW, y + 9, P.earrings); D(L - 1, y + 10, P.earrings); D(L + HW, y + 10, P.earrings); }
    if (P.headphones) { const c = P.headphones; R(L, y - 2, HW, 1, c); R(L - 2, y - 1, 1, 5, c); R(L + HW + 1, y - 1, 1, 5, c); R(L - 3, y + 4, 3, 5, c); R(L + HW, y + 4, 3, 5, c); }
    if (P.earpiece) { R(L + HW, y + 6, 2, 3, P.earpiece); }
    if (P.pencil) { R(L + HW, y + 3, 1, 5, P.pencilColor); D(L + HW, y + 2, '#3a2a20'); }
  }
  function brows(L, y, c) {
    const lx = L + 2, rx = L + HW - 5, by = y + (P.cejas === 'altas' ? 4 : 5);
    R(lx, by, 3, 1, c); R(rx, by, 3, 1, c);
    if (P.cejas === 'enfadadas') { D(lx + 2, by + 1, c); D(rx, by + 1, c); D(lx, by, skin[0]); D(rx + 2, by, skin[0]); D(lx, by - 1, c); D(rx + 2, by - 1, c); }
    if (P.cejas === 'tristes') { D(lx, by + 1, c); D(rx + 2, by + 1, c); }
    if (P.cejas === 'pobladas') { R(lx - 1, by, 4, 2, c); R(rx, by, 4, 2, c); }
  }
  function face(L, y, anim, frame) {
    const blink = anim === 'idle' && frame === 1;
    const ex1 = L + 2, ex2 = L + HW - 4;                 // ojo izquierdo / derecho (2×2)
    brows(L, y, P.hairStyle === 'bald' || P.hair === '#f0f0f0' ? shade(P.hair, -0.25) : shade(P.hair, -0.35));
    if (blink) { R(ex1, y + 7, 2, 1, skin[1]); R(ex2, y + 7, 2, 1, skin[1]); }
    else {
      R(ex1, y + 6, 2, 2, '#fbf8f0'); R(ex2, y + 6, 2, 2, '#fbf8f0');
      R(ex1 + 1, y + 6, 1, 2, P.eyes); R(ex2, y + 6, 1, 2, P.eyes);   // las pupilas miran al centro: cara despierta
    }
    if (P.eyebags) { R(ex1, y + 8, 2, 1, shade(P.skin, -0.3)); R(ex2, y + 8, 2, 1, shade(P.skin, -0.3)); }
    // nariz
    const nx = cx - 1;
    if (P.nariz === 'grande') { R(nx, y + 7, 2, 3, skin[0]); R(nx + 1, y + 7, 1, 3, skin[1]); R(nx - 1, y + 9, 1, 1, skin[1]); }
    else { D(nx + 1, y + 8, skin[1]); D(nx + 1, y + 9, skin[1]); D(nx, y + 9, skin[1]); }
    // boca
    const my = y + 11, talk = anim === 'talk' ? frame : 0;
    if (talk === 1) { R(cx - 2, my - 1, 4, 2, '#3a1218'); R(cx - 1, my, 2, 1, '#c84a50'); }
    else if (talk === 2) R(cx - 1, my, 3, 1, '#3a1218');
    else R(cx - 2, my, 4, 1, lip);
    if (P.mustache) R(cx - 3, my - 1, 6, 1, hair[0]);
    if (P.beard === 'long') {
      // la barba de Eutimio: le tapa la barbilla y le cae sobre el pecho (la boca asoma al hablar)
      for (let r = 0; r < 12; r++) {
        const yy = my + r, w = r < 3 ? HW - 2 : Math.max(2, HW - 2 - (r - 2));
        R(cx - (w >> 1), yy, w, 1, hair[0]); D(cx - (w >> 1) + w - 1, yy, hair[1]);
      }
      R(cx - 3, my - 1, 6, 1, hair[0]);                                       // bigote
      if (talk === 1) R(cx - 2, my, 4, 2, '#3a1218'); else if (talk === 2) R(cx - 1, my, 3, 1, '#3a1218'); else R(cx - 2, my, 4, 1, lip);
      R(L, y + 9, 2, 3, hair[0]); R(L + HW - 2, y + 9, 2, 3, hair[1]);
    }
    if (P.beard === 'full') {
      // barba corta y cerrada (Fermín): enmarca la mandíbula y deja la boca a la vista
      R(L, y + 8, 2, 5, hair[0]); R(L + HW - 2, y + 8, 2, 5, hair[1]);
      R(L + 1, y + 12, HW - 2, 1, hair[0]); R(L + 3, y + 13, HW - 6, 1, hair[0]); R(cx - 3, my - 1, 6, 1, hair[0]);
      if (talk === 1) R(cx - 2, my, 4, 2, '#3a1218'); else if (talk === 2) R(cx - 1, my, 3, 1, '#3a1218'); else R(cx - 2, my, 4, 1, lip);
    }
    if (P.crumbs && P.beard !== 'long') { D(cx + 3, my + 1, P.crumbs); }
  }
  function glassesFront(L, y) {
    if (!P.glasses) return;
    const fc = P.glassesColor, lens = '#dce8f4', ex1 = L + 2, ex2 = L + HW - 4;
    if (P.glasses === 'thick') {
      // gafas de pasta enormes (Yoli): aros de 4×4 que se comen media cara
      for (const ex of [ex1, ex2]) { R(ex - 1, y + 5, 4, 4, fc); R(ex, y + 6, 2, 2, lens); }
      R(ex1 + 3, y + 6, ex2 - ex1 - 3, 1, fc); D(L - 1, y + 6, fc); D(L + HW, y + 6, fc);
      R(ex1 + 1, y + 6, 1, 2, P.eyes); R(ex2, y + 6, 1, 2, P.eyes);
    } else if (P.glasses === 'square') {
      for (const ex of [ex1, ex2]) { R(ex - 1, y + 5, 4, 1, fc); R(ex - 1, y + 8, 4, 1, fc); R(ex - 1, y + 5, 1, 4, fc); R(ex + 2, y + 5, 1, 4, fc); }
      R(ex1 + 3, y + 6, ex2 - ex1 - 4, 1, fc); D(L - 1, y + 6, fc); D(L + HW, y + 6, fc);
      if (P.glassesTape) R(cx - 1, y + 5, 2, 3, P.glassesTape);
    } else if (P.glasses === 'half') {
      // gafas de leer en la punta de la nariz (Aurora): media luna bajo los ojos y la mirada por encima
      for (const ex of [ex1, ex2]) { R(ex - 1, y + 9, 4, 1, fc); D(ex - 1, y + 8, fc); D(ex + 2, y + 8, fc); R(ex, y + 8, 2, 1, lens); }
      R(ex1 + 3, y + 8, ex2 - ex1 - 3, 1, fc);
      if (P.glassesChain) { D(L, y + 9, P.glassesChain); D(L + HW - 1, y + 9, P.glassesChain); for (let i = 0; i < 4; i += 2) { D(L - 1, y + 11 + i, P.glassesChain); D(L + HW, y + 11 + i, P.glassesChain); } }
    } else if (P.glasses === 'round') {
      // gafas redondas (Valentín): aros de 4×4 con las esquinas comidas
      for (const ex of [ex1, ex2]) { R(ex, y + 5, 2, 1, fc); R(ex, y + 8, 2, 1, fc); R(ex - 1, y + 6, 1, 2, fc); R(ex + 2, y + 6, 1, 2, fc); }
      R(ex1 + 3, y + 6, ex2 - ex1 - 4, 1, fc); D(L - 1, y + 6, fc); D(L + HW, y + 6, fc);
    } else {
      for (const ex of [ex1, ex2]) { R(ex - 1, y + 5, 4, 1, fc); R(ex - 1, y + 8, 4, 1, fc); D(ex - 1, y + 6, fc); D(ex - 1, y + 7, fc); D(ex + 2, y + 6, fc); D(ex + 2, y + 7, fc); }
      R(ex1 + 3, y + 6, ex2 - ex1 - 4, 1, fc);
    }
  }
  function hairFront(L, y, back) {
    const s = P.hairStyle, h0 = hair[0], h1 = hair[1], w = HW;
    const cap = (rows) => { R(L + 2, y - 1, w - 4, 1, h0); R(L, y, w, rows, h0); R(L + w - 2, y, 2, rows, h1); };
    if (back && !['balding', 'bald', 'combover'].includes(s)) { R(L - 1, y, w + 2, HH - 3, h0); R(L + w - 2, y, 3, HH - 3, h1); }
    if (s === 'cowlick') {
      // Bruno: pelo revuelto con un remolino enorme que apunta arriba (silueta reconocible a 1×)
      cap(4); R(L - 1, y + 1, 1, 6, h0); R(L + w, y + 1, 1, 5, h1);
      for (let i = 0; i < w; i += 3) D(L + i + 1, y + 4, h0);                // flequillo en picos
      R(cx - 1, y - 3, 3, 2, h0); R(cx + 1, y - 5, 2, 2, h0); R(cx + 3, y - 7, 2, 2, h0); D(cx + 5, y - 8, h0); D(cx + 2, y - 4, h1);
      R(L + 1, y - 2, 3, 1, h0); D(L, y - 1, h0);
      return;
    }
    if (s === 'bun') {
      // Aurora: canas recogidas y un moño alto con el boli rojo clavado
      cap(3); R(L - 1, y + 2, 2, 7, h0); R(L + w - 1, y + 2, 2, 7, h1);
      R(cx - 4, y - 6, 8, 5, h0); R(cx - 3, y - 7, 6, 1, h0); R(cx + 2, y - 6, 2, 5, h1);
      if (P.hairPencil) { R(cx - 7, y - 5, 13, 1, P.hairPencil); D(cx + 6, y - 5, '#3a2a20'); D(cx - 7, y - 6, P.hairPencil); }
      return;
    }
    if (s === 'balding' || s === 'bald') {
      // calva brillante y dos matas a los lados que se escapan (Teodoro)
      if (back) {
        // de espaldas: la coronilla calva a la vista y la herradura de pelo, BAJA y con el borde irregular (no una venda)
        // (la herradura, en el tono de sombra del pelo y con la nuca de piel debajo: así no parece una venda ni una barba)
        R(L - 2, y + 4, 3, 6, h0); R(L + w - 1, y + 4, 3, 6, h1);
        R(L, y + 8, w, 2, h1); for (let i = 1; i < w - 1; i += 2) D(L + i, y + 7, h1);
        R(L + 3, y + 2, 2, 1, shade(P.skin, 0.35));
        return;
      }
      R(L - 2, y + 4, 3, 6, h0); R(L + w - 1, y + 4, 3, 6, h1); D(L - 3, y + 5, h0); D(L + w + 2, y + 5, h1); D(L - 3, y + 7, h0); D(L + w + 2, y + 7, h1);
      D(L + 3, y + 1, shade(P.skin, 0.35)); D(L + 4, y + 1, shade(P.skin, 0.35));
      return;
    }
    if (s === 'combover') {
      // Gervasio: cortinilla de tres mechones sobre la calva
      if (back) { R(L, y + 5, w, 5, h0); }
      R(L - 1, y + 3, 2, 6, h0); R(L + w - 1, y + 3, 2, 6, h1);
      for (let r = 0; r < 3; r++) R(L + 1, y + r * 2, w - 2 - r, 1, h0);
      D(L + w - 2, y + 1, h0); D(L + w - 1, y + 2, h0);
      return;
    }
    if (s === 'mane') {
      // Maripaz: melena rubia cardada, el doble de ancha que la cabeza
      R(L - 4, y - 4, w + 8, 4, h0); R(L - 2, y - 5, w + 4, 1, h0); R(L - 5, y, 5, HH + 3, h0); R(L + w, y, 5, HH + 3, h1);
      R(L - 4, y + HH + 3, 4, 2, h0); R(L + w, y + HH + 3, 4, 2, h1); R(L, y, w, 3, h0); R(L + w, y - 3, 3, 6, h1);
      for (const [dx, dy] of [[-4, -4], [w + 3, -4], [-5, HH + 2], [w + 4, HH + 2], [-4, HH + 4], [w + 3, HH + 4]]) g.clearRect(L + dx, y + dy, 1, 1);
      for (let i = 0; i < w; i += 2) D(L + i, y + 3, h0);
      if (back) R(L - 4, y, w + 8, HH + 4, h0);
      return;
    }
    if (s === 'quiff') {
      // Íñigo: tupé engominado alto y la raya marcada
      cap(3); R(L - 1, y + 1, 1, 5, h0); R(L + w, y + 1, 1, 5, h1);
      R(L + 1, y - 4, w - 1, 4, h0); R(L + 3, y - 5, w - 2, 1, h0); D(L + w, y - 5, h0); R(L + w - 3, y - 4, 3, 4, h1);
      R(L + 3, y - 3, 4, 1, shade(P.hair, 0.45));                              // brillo de gomina
      D(L + 3, y + 1, P.skin);                                                // la raya
      return;
    }
    if (s === 'highponytail') {
      // Yoli: coleta altísima que sale disparada hacia un lado, con el mechón rosa
      cap(3); R(L - 1, y + 1, 2, 6, h0); R(L + w - 1, y + 1, 2, 6, h1);
      R(cx - 1, y - 4, 4, 4, h0); R(cx + 2, y - 7, 4, 4, h0); R(cx + 5, y - 6, 3, 3, h0); R(L + w + 1, y - 4, 3, 9, h1); R(L + w + 2, y + 5, 2, 5, h1); D(L + w + 2, y + 10, h1);
      if (P.hairStreak) { R(L + 2, y, 2, 3, P.hairStreak); D(L + 1, y + 3, P.hairStreak); R(L + w + 2, y - 2, 1, 7, P.hairStreak); }
      return;
    }
    if (s === 'messy') {
      // Brais: greñas de no haber dormido
      cap(4); R(L - 1, y + 1, 1, 6, h0); R(L + w, y + 1, 1, 6, h1);
      for (let i = 0; i < w; i += 2) { D(L + i, y - 2 - (i % 4 === 0 ? 1 : 0), h0); D(L + i + 1, y + 4, h0); }
      return;
    }
    if (s === 'bouffant') {
      // Begoña: cardado en bola, alto y redondo (el moño de peluquería de los sábados)
      R(L - 2, y - 5, w + 4, 6, h0); R(L, y - 7, w, 2, h0); R(L + 2, y - 8, w - 4, 1, h0);
      R(L - 3, y - 3, 1, 12, h0); R(L - 2, y + 1, 2, 10, h0); R(L + w, y + 1, 2, 10, h1); R(L + w + 2, y - 3, 1, 12, h1);
      R(L + w - 1, y - 6, 3, 7, h1); R(L, y + 1, w, 2, h0); D(L + 2, y + 3, h0); D(L + w - 3, y + 3, h0);
      if (back) R(L - 2, y, w + 4, HH - 2, h0);
      return;
    }
    if (s === 'parted') {
      // raya al lado, bien peinado: onda sobre la frente hacia un lado
      cap(3); R(L - 1, y + 1, 1, 6, h0); R(L + w, y + 1, 1, 6, h1);
      R(L + 4, y + 3, w - 5, 1, h0); R(L + 6, y + 4, w - 7, 1, h0); D(L + 3, y, P.skin); D(L + 3, y + 1, P.skin);
      return;
    }
    // 'short': casquete plano y patillas
    cap(3); R(L - 1, y + 1, 1, 6, h0); R(L + w, y + 1, 1, 6, h1); R(L, y + 3, 2, 2, h0); R(L + w - 2, y + 3, 2, 2, h1);
  }
  function hatFront(L, y, back) {
    if (P.hat === 'cap') {
      // gorra de plato de conserje: copa ancha, cinta dorada y visera negra (de espaldas, sin visera)
      const c = two(P.hatColor);
      R(L - 2, y - 4, HW + 4, 4, c[0]); R(L - 1, y - 5, HW + 2, 1, c[0]); R(L + HW, y - 4, 2, 4, c[1]);
      R(L - 1, y, HW + 2, 2, P.capBand); if (!back) { R(L - 1, y + 2, HW + 2, 2, '#18161c'); D(cx, y - 2, P.capBand); }
      return;
    }
    if (P.hat !== 'visor') return;
    // visera verde de corrector, exagerada: ala ancha translúcida (verde claro) y cinta
    const c = two(P.hatColor);
    if (back) { R(L - 1, y + 3, HW + 2, 1, c[1]); R(L - 3, y + 3, 2, 2, c[0]); R(L + HW + 1, y + 3, 2, 2, c[1]); return; }   // de espaldas: solo la tira y el ala asomando
    R(L - 2, y + 2, HW + 4, 2, c[1]);
    R(L - 3, y + 4, HW + 6, 2, c[0]); R(L - 3, y + 5, HW + 6, 1, mix(P.hatColor, '#ffffff', 0.35));
  }

  // ------------------------------------------------------------------ cabeza de perfil (mira a la derecha)
  function headSide(anim, frame) {
    const n = HH, w = HW - 1, L = cx - (w >> 1) - 1, y = headTop;
    R(cx - 2, top - 2, 4, 2, skin[1]);
    headShape(L, w, n, skin[0], skin[0]);
    R(L, y + 9, 2, 3, skin[1]);                                                // nuca en sombra
    const fx = L + w;                                                          // la cara, a la derecha
    // nariz
    if (P.nariz === 'grande') { R(fx, y + 7, 2, 3, skin[0]); D(fx + 1, y + 9, skin[1]); } else { R(fx, y + 7, 1, 3, skin[0]); D(fx, y + 9, skin[1]); }
    const blink = anim === 'idle' && frame === 1;
    if (blink) R(fx - 3, y + 7, 2, 1, skin[1]); else { R(fx - 3, y + 6, 2, 2, '#fbf8f0'); R(fx - 2, y + 6, 1, 2, P.eyes); }
    const bc = shade(P.hair, -0.35), by = y + (P.cejas === 'altas' ? 4 : 5);
    R(fx - 4, by, 3, 1, bc); if (P.cejas === 'enfadadas') D(fx - 2, by + 1, bc); if (P.cejas === 'pobladas') R(fx - 5, by, 4, 2, bc);
    if (P.eyebags) R(fx - 3, y + 8, 2, 1, shade(P.skin, -0.3));
    const talk = anim === 'talk' ? frame : 0, my = y + 11;
    if (talk === 1) R(fx - 3, my - 1, 3, 2, '#3a1218'); else if (talk === 2) R(fx - 2, my, 2, 1, '#3a1218'); else R(fx - 2, my, 2, 1, lip);
    R(L + 4, y + 6, 2, 3, skin[1]);                                            // oreja
    if (P.mustache) R(fx - 3, my - 1, 3, 1, hair[0]);
    if (P.beard === 'long') { for (let r = 0; r < 12; r++) { const ww2 = r < 3 ? 6 : Math.max(2, 6 - (r - 2)); R(fx - ww2 + (r > 3 ? 1 : 0), my + r, ww2, 1, hair[0]); } R(fx - 3, my - 1, 3, 1, hair[0]); R(L + 5, y + 9, 2, 3, hair[0]); if (talk) R(fx - 2, my, 2, 1, '#3a1218'); }
    if (P.beard === 'full') { R(L + 5, y + 9, fx - L - 8, 3, hair[0]); R(L + 6, y + 12, fx - L - 6, 2, hair[0]); R(fx - 3, my - 1, 3, 1, hair[0]); }
    // gafas
    if (P.glasses) {
      const fc = P.glassesColor;
      if (P.glasses === 'half') { R(fx - 4, y + 9, 4, 1, fc); R(L + 5, y + 8, fx - L - 9, 1, fc); }
      else if (P.glasses === 'thick') { R(fx - 4, y + 5, 4, 4, fc); R(fx - 3, y + 6, 2, 2, '#dce8f4'); D(fx - 2, y + 6, P.eyes); D(fx - 2, y + 7, P.eyes); R(L + 5, y + 6, fx - L - 9, 1, fc); }
      else { R(fx - 4, y + 5, 4, 1, fc); R(fx - 4, y + 8, 4, 1, fc); D(fx - 1, y + 6, fc); D(fx - 1, y + 7, fc); R(L + 5, y + 6, fx - L - 9, 1, fc); if (P.glassesTape) D(fx - 1, y + 6, P.glassesTape); }
      if (P.glassesChain) for (let i = 0; i < 6; i += 2) D(L + 4, y + 10 + i, P.glassesChain);
    }
    // pelo de perfil
    const s = P.hairStyle, h0 = hair[0], h1 = hair[1];
    const capS = (rows) => { R(L + 2, y - 1, w - 4, 1, h0); R(L, y, w - 1, rows, h0); R(L - 1, y + 1, 4, 8, h0); R(L - 1, y + 6, 2, 3, h1); };
    if (s === 'cowlick') { capS(4); R(L + 5, y - 3, 3, 2, h0); R(L + 7, y - 5, 2, 2, h0); R(L + 9, y - 7, 2, 2, h0); D(fx - 1, y + 4, h0); }
    else if (s === 'bun') { capS(3); R(L - 3, y - 4, 7, 6, h0); R(L - 2, y - 5, 5, 1, h0); if (P.hairPencil) { R(L - 6, y - 3, 13, 1, P.hairPencil); D(L + 6, y - 3, '#3a2a20'); } }
    else if (s === 'balding' || s === 'bald') { R(L - 1, y + 4, 4, 6, h0); D(L - 2, y + 5, h0); D(L - 2, y + 8, h0); D(L + 3, y + 1, shade(P.skin, 0.35)); }
    else if (s === 'combover') { R(L - 1, y + 3, 4, 6, h0); for (let r = 0; r < 3; r++) R(L + 1 + r, y + r * 2, w - 3 - r, 1, h0); }
    else if (s === 'mane') {
      // melena cardada de perfil: cúpula redonda, flequillo que se riza sobre la frente y la mata de atrás en tres mechones
      R(L - 2, y - 5, w - 1, 1, h0); R(L - 4, y - 4, w + 3, 2, h0); R(L - 5, y - 2, w + 4, 3, h0);
      R(fx - 4, y + 1, 4, 2, h0); D(fx - 1, y + 3, h0); D(fx, y + 1, h0);
      for (let r = 0; r < HH + 4; r++) {
        const wl = r < 2 ? 8 : r < HH ? 9 : 8 - (r - HH);
        R(L - 6, y + r, wl, 1, h0);
      }
      R(L - 7, y + 2, 1, HH - 1, h0);
      R(L - 3, y + 2, 1, HH, h1); R(L - 6, y + 4, 1, HH - 2, h1);                       // la separación de los mechones
      for (const dx of [-7, -4, -1]) D(L + dx, y + HH + 4, h0);                          // las puntas, onduladas
      D(L + 2, y - 3, mix(P.hair, '#ffffff', 0.4)); D(L + 3, y - 3, mix(P.hair, '#ffffff', 0.4));
    }
    else if (s === 'bouffant') { R(L - 3, y - 7, w + 2, 8, h0); R(L - 1, y - 8, w - 2, 1, h0); R(L - 4, y - 4, 2, 13, h0); R(L - 2, y + 1, 4, 9, h0); R(fx - 3, y + 1, 3, 2, h0); R(L + 1, y - 6, 1, 6, h1); }
    else if (s === 'parted') { capS(3); R(L + 3, y + 3, w - 5, 1, h0); D(fx - 1, y + 4, h0); }
    else if (s === 'quiff') { capS(3); R(L + 1, y - 4, w + 1, 4, h0); R(L + 4, y - 5, w - 1, 1, h0); R(L + 4, y - 3, 4, 1, shade(P.hair, 0.45)); }
    else if (s === 'highponytail') { capS(3); R(L - 1, y - 4, 4, 4, h0); R(L - 4, y - 6, 4, 4, h0); R(L - 6, y - 3, 3, 12, h1); D(L - 6, y + 9, h1); if (P.hairStreak) R(L - 5, y - 2, 1, 8, P.hairStreak); }
    else if (s === 'messy') { capS(4); for (let i = 0; i < w; i += 2) D(L + i, y - 2, h0); D(fx - 1, y + 4, h0); }
    else { capS(3); R(L + w - 3, y + 3, 2, 1, h0); }
    if (P.hat === 'visor') { const c = two(P.hatColor); R(L - 1, y + 2, w + 1, 2, c[1]); R(fx - 2, y + 4, 6, 2, c[0]); R(fx - 2, y + 5, 6, 1, mix(P.hatColor, '#ffffff', 0.35)); }
    if (P.hat === 'cap') { const c = two(P.hatColor); R(L - 1, y - 4, w + 2, 4, c[0]); R(L, y - 5, w, 1, c[0]); R(L - 1, y, w + 2, 2, P.capBand); R(fx - 2, y + 2, 6, 2, '#18161c'); }
    if (P.headphones) { const c = P.headphones; R(L + 1, y - 2, w - 2, 1, c); R(L + 3, y - 1, 1, 5, c); R(L + 2, y + 4, 4, 5, c); }
    if (P.earpiece) R(L + 4, y + 6, 2, 3, P.earpiece);
    if (P.pencil) { R(L + 3, y + 2, 1, 5, P.pencilColor); }
    if (P.headset) { R(L + 1, y - 2, w - 2, 1, P.headset); R(L + 3, y - 1, 1, 8, P.headset); R(L + 3, y + 9, 1, 1, P.headset); R(L + 4, y + 10, fx - L - 6, 1, P.headset); D(fx - 2, y + 10, '#e04030'); }
    if (P.earrings) { D(L + 5, y + 9, P.earrings); D(L + 5, y + 10, P.earrings); }
  }

  // ------------------------------------------------------------------ cuerpo de frente / de espaldas
  function torsoFront(back, walkF, reach) {
    const sh = body[1];
    for (let yy = top; yy <= waist; yy++) {
      const t = (yy - top) / torsoLen;
      let w = Math.round(sw + (ww - sw) * t);
      if (P.barriga && t > 0.35 && t < 0.95) w += P.barriga;
      if (yy === top) w -= 2;
      const x0 = cx - (w >> 1);
      R(x0, yy, w, 1, body[0]); R(x0 + w - 2, yy, 2, 1, sh);
    }
    if (P.delantal && !back) {   // delantal de dibujante (Leoncio): peto y falda hasta la rodilla, con manchas de rotulador
      const c = two(P.delantal), x0 = cx - (ww >> 1) + 1, w = ww - 2;
      R(cx - 3, top + 1, 6, 4, c[0]); R(x0, top + 5, w, waist - top - 4 + Math.round(legLen * 0.5), c[0]); R(x0 + w - 1, top + 5, 1, waist - top - 4 + Math.round(legLen * 0.5), c[1]);
      R(x0 + 2, waist - 3, w - 4, 3, c[1]);
      (P.manchas || []).forEach((m, i) => R(x0 + 1 + ((i * 5) % (w - 3)), top + 7 + ((i * 7) % 14), 2, 2, m));
    }
    if (vest && !back) {   // chaleco acolchado: dos costuras horizontales
      for (const k of [0.35, 0.7]) { const yy = top + Math.round(torsoLen * k), w = Math.round(sw + (ww - sw) * k); R(cx - (w >> 1), yy, w, 1, sh); }
    }
    if (!back) {
      if (parka) {
        // parka cerrada: cuello alzado que tapa el cuello, un pico mínimo de camisa, cremallera y dos bolsillos
        R(cx - 5, top - 2, 10, 3, coat[0]); R(cx + 2, top - 2, 3, 3, coat[1]); R(cx - 5, top + 1, 10, 1, pk);
        R(cx - 1, top - 1, 2, 2, shirt[0]);
        R(cx, top + 2, 1, waist - top - 1 + coatLen, pk);
        R(cx - (ww >> 1) + 1, waist + 2, 3, 1, pk); R(cx + (ww >> 1) - 4, waist + 2, 3, 1, pk);
      } else if (outer || vest) {
        // la uve deja ver la camisa
        for (let yy = top; yy < top + 7; yy++) { const wv = Math.max(1, 5 - ((yy - top) >> 1) * 1); R(cx - (wv >> 1), yy, wv, 1, shirt[0]); }
        if (coat && jacket) { D(cx - 3, top + 1, jacket[0]); D(cx + 2, top + 1, jacket[0]); }
        R(cx, top + 7, 1, waist - top - 6, shade(body[0], -0.32));             // la abertura
      }
      if (P.tie) { R(cx - 1, top, 2, 2, shade(P.tie, -0.3)); R(cx - 1, top + 2, 2, 8, P.tie); D(cx - 1, top + 10, shade(P.tie, -0.3)); if (P.tieDots) { D(cx - 1, top + 3, P.tieDots); D(cx, top + 6, P.tieDots); D(cx - 1, top + 8, P.tieDots); } }
      if (P.suspenders) { const c = P.suspenders; R(cx - 4, top, 2, torsoLen, c); R(cx + 2, top, 2, torsoLen, c); }
      if (P.emblem) { R(cx - 3, top + 5, 5, 3, P.emblem); D(cx - 2, top + 6, shade(P.emblem, -0.4)); D(cx, top + 6, shade(P.emblem, -0.4)); }
      if (P.badge) {   // cordón rojo de la acreditación y la tarjeta blanca (el becario)
        for (let i = 0; i < 6; i++) { D(cx - 3 + (i >> 1), top + i, P.badge); D(cx + 2 - (i >> 1), top + i, P.badge); }
        R(cx - 2, top + 6, 4, 4, '#f4f0e0'); R(cx - 1, top + 7, 2, 1, '#3a4a8a');
      }
      if (P.backpack && parka) { const c = shade(P.backpack, -0.2); R(cx - (sw >> 1) + 1, top + 1, 1, 9, c); R(cx + (sw >> 1) - 2, top + 1, 1, 9, c); }
      else if (P.backpack) { const c = two(P.backpack); R(cx - (sw >> 1) + 1, top, 2, 9, c[0]); R(cx + (sw >> 1) - 3, top, 2, 9, c[1]); }
      if (P.pocketItem) {
        const px0 = cx + 2, py0 = top + 3, pc = P.pocketItem;
        if (P.pocketKind === 'phones') { R(px0, py0, 1, 3, pc); R(px0 + 1, py0 - 1, 1, 4, '#5a5a66'); R(px0 + 2, py0, 1, 3, pc); }
        else if (P.pocketKind === 'ruler') R(px0 + 1, py0 - 2, 1, 5, pc);
        else if (P.pocketKind === 'radio') { R(px0, py0, 3, 4, pc); D(px0 + 2, py0 - 2, pc); D(px0 + 2, py0 - 1, pc); D(px0 + 1, py0 + 1, '#e04030'); }
        else R(px0 + 1, py0 - 1, 1, 3, pc);
      }
      if (P.crumbs) { D(cx - 3, top + 6, P.crumbs); D(cx + 2, top + 9, P.crumbs); D(cx - 1, top + 11, P.crumbs); }
      if (P.hood) { const c = two(P.hood); R(cx - 6, top - 1, 3, 3, c[0]); R(cx + 3, top - 1, 3, 3, c[1]); R(cx - 4, waist - 5, 8, 3, c[1]); D(cx - 2, top + 2, '#e8e8e8'); D(cx + 1, top + 2, '#e8e8e8'); D(cx - 2, top + 3, '#e8e8e8'); D(cx + 1, top + 4, '#e8e8e8'); }
      if (P.neckphones) { const c = P.neckphones; R(cx - 5, top - 1, 10, 1, c); R(cx - 6, top, 3, 3, c); R(cx + 3, top, 3, 3, c); }
      if (P.scarf && parka) {
        // sobre la parka: la vuelta tapa el cuello alzado y un extremo cuelga por delante, con dos rayas
        const c = two(P.scarf); R(cx - 6, top - 2, 12, 3, c[0]); R(cx + 2, top - 2, 4, 3, c[1]); R(cx - 4, top + 1, 4, 10, c[0]); R(cx - 1, top + 1, 1, 10, c[1]);
        if (P.scarfStripe) { R(cx - 4, top + 5, 4, 1, P.scarfStripe); R(cx - 4, top + 8, 4, 1, P.scarfStripe); R(cx - 6, top - 2, 2, 3, P.scarfStripe); }
      } else if (P.scarf) { const c = two(P.scarf); R(cx - 4, top - 1, 8, 2, c[0]); R(cx + 1, top + 1, 3, 8, c[1]); if (P.scarfStripe) { R(cx + 1, top + 4, 3, 1, P.scarfStripe); R(cx - 4, top - 1, 2, 2, P.scarfStripe); } }
      if (P.loupe) { for (let i = 0; i < 7; i++) { D(cx - 4 + (i >> 1), top + i, '#2a2a30'); } R(cx - 2, top + 7, 4, 4, P.loupe); R(cx - 1, top + 8, 2, 2, '#dce8f4'); }
      if (P.badges) {   // las acreditaciones de Pilar: varios cordones de colores y un mazo de tarjetas
        const cols = ['#ffcc00', '#e04040', '#40a0f0', '#f4f4f4'];
        for (let k = 0; k < Math.min(4, P.badges); k++) for (let i = 0; i < 6 + k; i++) { D(cx - 4 + k + (i >> 2), top + i, cols[k]); D(cx + 3 - k - (i >> 2), top + i, cols[k]); }
        R(cx - 3, top + 7, 6, 5, '#f4f0e0'); R(cx - 2, top + 9, 6, 4, P.badge || '#ffcc00'); R(cx - 1, top + 10, 3, 1, '#2a2a30');
      }
    } else {
      if (P.suspenders) for (let i = 0; i < torsoLen; i++) { const o = Math.round(i * 0.3); R(cx - 4 + o, top + i, 2, 1, P.suspenders); R(cx + 2 - o, top + i, 2, 1, P.suspenders); }
      if (P.hood) { const c = two(P.hood); R(cx - 5, top - 2, 10, 5, c[0]); R(cx - 4, top + 3, 8, 1, c[1]); }
      if (parka) { R(cx - 5, top - 2, 10, 3, coat[0]); R(cx + 2, top - 2, 3, 3, coat[1]); }
      if (P.scarf) R(cx - (parka ? 6 : 4), top - (parka ? 2 : 1), parka ? 12 : 8, parka ? 3 : 2, P.scarf);
      if (P.backpack) {
        const c = two(P.backpack);
        R(cx - 6, top + 1, 12, 13, c[0]); R(cx + 4, top + 1, 2, 13, c[1]); R(cx - 4, top + 7, 8, 5, c[1]); R(cx - 4, top + 7, 8, 1, c[0]);
      }
      if (P.backSign) { const by = top + (P.backpack ? 2 : 3); R(cx - 4, by, 8, 6, P.backSignBorder); R(cx - 3, by + 1, 6, 4, P.backSign); R(cx - 2, by + 2, 4, 1, '#5a5a66'); }
    }
    // faldón del abrigo
    if (coat) {
      for (let i = 1; i <= coatLen; i++) {
        const w = parka ? ww + 2 : ww + 2 + Math.floor(i / 3), x0 = cx - (w >> 1);
        R(x0, waist + i, w, 1, coat[0]); R(x0 + w - 2, waist + i, 2, 1, coat[1]);
        if (!back && !parka) D(cx, waist + i, coat[1]);
      }
      if (parka) R(cx - ((ww + 2) >> 1), waist + coatLen, ww + 2, 1, pk);    // el bajo de la parka
    } else if (!skirt) { R(cx - (ww >> 1), waist, ww, 1, shade(P.pants, -0.45)); }
    if (P.keys && !back) { R(cx + (ww >> 1) - 1, waist - 1, 4, 4, P.keys); R(cx + (ww >> 1), waist, 2, 2, shade(P.keys, -0.45)); }   // rollo de cinta
    if (P.beltRadio && !back) { const bx = cx - (ww >> 1) - 2; R(bx, waist - 2, 3, 5, P.beltRadio); D(bx + 1, waist - 4, P.beltRadio); D(bx + 1, waist - 3, P.beltRadio); D(bx + 1, waist, '#e04030'); }
    // brazos
    const armLen = torsoLen + 1, swing = [0, 1, 0, -1][walkF] || 0;
    for (const side of [-1, 1]) {
      const ax = side < 0 ? cx - (sw >> 1) - 3 : cx + (sw >> 1);
      const sl = side < 0 ? sleeve[0] : sleeve[1];
      if (reach && side > 0 && !back) { R(ax, top + 1, 3, 5, sl); R(ax + 1, top - 3, 3, 5, sl); R(ax + 1, top - 6, 3, 3, handC(1)); continue; }
      const len = armLen + (side < 0 ? swing : -swing);
      if (sleeveShort) { R(ax, top + 1, 3, 5, sl); R(ax, top + 6, 3, len - 7, side < 0 ? skin[0] : skin[1]); }
      else R(ax, top + 1, 3, len - 2, sl);
      if (parka) { R(side < 0 ? ax + 2 : ax, top + 2, 1, len - 4, pk); R(ax, top + len - 3, 3, 1, pk); }   // la manga se separa del cuerpo; puño
      if (P.cuffs && !sleeveShort) R(ax, top + len - 3, 3, 1, P.cuffs);
      if (P.armbands && !sleeveShort) R(ax, top + len - 8, 3, 6, P.armbands);   // manguitos
      if (P.epaulettes) R(ax - (side < 0 ? 1 : -1), top, 4, 2, P.epaulettes);
      R(ax, top + len - 1, 3, 3, handC(side));
      if (P.bracelets) R(ax, top + len - 1, 3, 1, P.bracelets);
      if (P.manta) continue;
    }
    if (P.manta) mantaFront(back);
    if (!back) propFront(cx + (sw >> 1), top + armLen, cx - (sw >> 1) - 3);
  }
  function mantaFront(back) {
    // la manta de cuadros por los hombros (Teodoro): rojo liso con rayas oscuras cada 4 px
    const [c1, c2] = P.manta, w = sw + 8, x0 = cx - (w >> 1);
    for (let yy = top - 1; yy < top + 10; yy++) {
      const wr = yy === top - 1 ? w - 6 : w, xs = cx - (wr >> 1);
      for (let xx = xs; xx < xs + wr; xx++) {
        if (!back && yy >= top + 1 && Math.abs(xx - cx + 0.5) < (yy - top) * 0.7) continue;
        D(xx, yy, ((xx - x0) % 7 < 2 || (yy - top + 1) % 7 === 4) ? c2 : c1);   // tartán: cuadros grandes, pocas rayas
      }
    }
  }
  function propFront(hx, hy, lx) {
    const pc = P.propColor;
    if (P.prop === 'folder') { const c = two(pc || '#c0a060'); R(lx - 2, top + 4, 3, 13, c[0]); R(lx - 2, top + 16, 3, 1, c[1]); }
    else if (P.prop === 'mallet') { const c = two(pc || '#b03028'); R(hx + 1, hy - 10, 1, 12, '#6c3e22'); R(hx - 1, hy - 14, 6, 5, c[0]); R(hx - 1, hy - 10, 6, 1, c[1]); }
    else if (P.prop === 'postits') { R(hx - 1, hy, 5, 4, '#f8e040'); R(hx - 1, hy + 3, 5, 1, '#c0a820'); D(hx + 3, hy, '#f080b0'); }
    else if (P.prop === 'eyedrops') { R(hx, hy - 1, 3, 4, '#f4f8ff'); R(hx, hy - 2, 3, 1, pc || '#40a0e0'); }
    else if (P.prop === 'phone') R(hx, hy - 1, 2, 3, pc || '#202028');
    else if (P.prop === 'stamps') { R(hx - 1, hy - 4, 3, 4, '#6c3e22'); R(hx - 2, hy, 5, 2, pc || '#c02828'); }
  }
  function legsFront(walkF, back) {
    const lift = [0, 2, 0, 0][walkF] || 0, lift2 = [0, 0, 0, 2][walkF] || 0;
    const lw = Math.max(4, Math.min(8, (ww >> 1)));
    const lx = cx - lw, rx = cx;
    if (skirt) {
      const sh = Math.round(legLen * 0.6);
      for (let i = 0; i < sh; i++) { const w = ww + 1 + Math.floor(i / 2.5), x0 = cx - (w >> 1); R(x0, waist + i, w, 1, skirt[0]); R(x0 + w - 2, waist + i, 2, 1, skirt[1]); }
      R(lx + 1, waist + sh, 2, legLen - sh - lift, skin[0]);
      R(rx + 1, waist + sh, 2, legLen - sh - lift2, skin[1]);
    } else {
      R(lx, waist + 1, lw, legLen - lift, pants[0]);
      R(rx, waist + 1, lw, legLen - lift2, pants[0]);
      R(rx, waist + 2, 1, legLen - 2 - lift2, pants[1]); R(rx + lw - 1, waist + 1, 1, legLen - lift2, pants[1]);
    }
    const sy = feetY - 1;
    R(lx - 1, sy - lift, lw + 1, 2, shoes[0]); R(rx, sy - lift2, lw + 1, 2, shoes[0]);
    R(rx + lw - 1, sy - lift2, 1, 2, shoes[1]); R(lx - 1, sy - lift + 1, lw + 1, 1, shoes[1]); R(rx, sy - lift2 + 1, lw + 1, 1, shoes[1]);
    if (back) R(lx - 1, sy - lift, lw + 1, 1, shoes[1]);
  }

  // ------------------------------------------------------------------ cuerpo de perfil
  function bodySide(walkF, reach, anim) {
    const L = cx - (sideW >> 1) - 1;
    const poses = [[5, -4, 0, 0], [1, -1, 0, 2], [-4, 5, 0, 0], [-1, 1, 2, 0]];
    const pose = anim === 'walk' ? poses[walkF] : [1, -1, 0, 0];
    const lw = Math.max(4, Math.round(sideW * 0.5));
    const leg = (footDX, lift, far) => {
      for (let i = 0; i <= legLen; i++) {
        const t = i / legLen, xx = Math.round(cx - 1 + footDX * t);
        const yy = waist + 1 + i - (t > 0.5 ? Math.round(lift * (t - 0.5) * 2) : 0);
        if (skirt && i < legLen * 0.6) continue;
        R(xx - (lw >> 1), yy, skirt ? 2 : lw, 1, skirt ? skin[far ? 1 : 0] : pants[far ? 1 : 0]);
      }
      const fx = Math.round(cx - 1 + footDX) - (lw >> 1), fy = feetY - 1 - lift;
      R(fx, fy, lw + 3, 2, shoes[far ? 1 : 0]); if (!far) R(fx, fy + 1, lw + 3, 1, shoes[1]);
    };
    leg(pose[1], pose[3], true);
    leg(pose[0], pose[2], false);
    if (skirt) { const sh = Math.round(legLen * 0.6); for (let i = 0; i < sh; i++) { const w = sideW + 1 + Math.floor(i / 2.5); R(cx - (w >> 1) - 1, waist + i, w, 1, skirt[0]); D(cx - (w >> 1) - 1, waist + i, skirt[1]); } }
    // tronco
    const bel = P.barriga ? P.barriga : 0;
    for (let yy = top; yy <= waist; yy++) {
      const t = (yy - top) / torsoLen;
      let w = sideW, x0 = L;
      if (bel && t > 0.3 && t < 0.95) w += bel;
      if (yy === top) { x0 += 1; w -= 2; }
      R(x0, yy, w, 1, body[0]); D(x0, yy, body[1]);
    }
    if (parka) { R(L + 1, top - 2, sideW - 1, 3, coat[0]); D(L + 1, top - 2, coat[1]); R(L + sideW - 1, top - 1, 1, 2, shirt[0]); R(L + sideW - 1, top + 2, 1, torsoLen - 1 + coatLen, pk); }
    else if (outer || vest) R(L + sideW - 2 + (bel ? 0 : 0), top, 2, 6, shirt[0]);
    if (P.tie) R(L + sideW - 1, top + 1, 1, 8, P.tie);
    if (P.suspenders) R(L + sideW - 3, top, 2, torsoLen, P.suspenders);
    if (P.scarf) { R(L + 1, top - (parka ? 2 : 1), sideW, parka ? 3 : 2, P.scarf); R(L + sideW - 1, top + 1, 2, 6, shade(P.scarf, -0.3)); }
    if (P.badge) { R(L + sideW - 1, top + 6, 2, 4, '#f4f0e0'); D(L + sideW - 2, top + 3, P.badge); D(L + sideW - 1, top + 5, P.badge); }
    if (P.emblem) R(L + sideW - 2, top + 5, 2, 3, P.emblem);
    if (P.delantal) { const c = two(P.delantal); R(L + sideW - 2, top + 1, 2, torsoLen + Math.round(legLen * 0.5), c[0]); R(L + sideW - 1, top + 5, 1, torsoLen - 4, c[1]); }
    if (P.loupe) { R(L + sideW - 1, top + 6, 2, 4, P.loupe); }
    if (P.badges) { R(L + sideW - 1, top + 6, 2, 6, '#f4f0e0'); R(L + sideW - 1, top + 9, 2, 3, P.badge || '#ffcc00'); }
    if (parka) { for (let i = 1; i <= coatLen; i++) { R(L, waist + i, sideW + 1, 1, coat[0]); D(L, waist + i, coat[1]); } R(L, waist + coatLen, sideW + 1, 1, pk); R(L + 2, waist + 2, 3, 1, pk); }
    else if (coat) { for (let i = 1; i <= coatLen; i++) { const w = sideW + 1 + Math.floor(i / 3); R(L - (i >> 2), waist + i, w, 1, coat[0]); D(L - (i >> 2), waist + i, coat[1]); } }
    else if (!skirt) R(L, waist, sideW + bel, 1, shade(P.pants, -0.45));
    if (P.beltRadio) { R(L - 2, waist - 2, 3, 5, P.beltRadio); D(L - 1, waist - 4, P.beltRadio); D(L - 1, waist - 3, P.beltRadio); }
    if (P.keys) { R(L + sideW - 2, waist - 1, 4, 4, P.keys); R(L + sideW - 1, waist, 2, 2, shade(P.keys, -0.45)); }
    if (P.backpack) { const c = two(P.backpack); R(L - 5, top + 1, 6, 13, c[0]); R(L - 5, top + 1, 1, 13, c[1]); R(L - 5, top + 13, 6, 1, c[1]); }
    if (P.backSign) { const bx = P.backpack ? L - 7 : L - 3; R(bx, top + 2, 3, 6, P.backSignBorder); R(bx, top + 3, 2, 4, P.backSign); }
    if (P.hood) { const c = two(P.hood); R(L - 2, top - 3, 4, 6, c[0]); R(L - 2, top + 2, 4, 1, c[1]); }
    if (P.neckphones) R(L + 1, top - 1, sideW, 2, P.neckphones);
    if (P.epaulettes) R(L + 1, top, sideW - 2, 2, P.epaulettes);
    if (P.manta) { const [c1, c2] = P.manta; for (let yy = top - 1; yy < top + 10; yy++) for (let xx = L - 3; xx < L + sideW + 2; xx++) D(xx, yy, ((xx - L + 3) % 7 < 2 || (yy - top + 1) % 7 === 4) ? c2 : c1); }
    // brazo cercano
    const swing = anim === 'walk' ? [-3, 0, 3, 0][walkF] : 0, armLen = torsoLen + 1, ax = cx - 1;
    if (reach) { R(ax - 1, top + 1, 3, 3, sleeve[0]); R(ax, top + 3, 8, 3, sleeve[0]); R(ax, top + 5, 8, 1, sleeve[1]); R(ax + 8, top + 3, 3, 3, handC(-1)); }
    else {
      for (let i = 0; i < armLen; i++) {
        const t = i / armLen, xx = Math.round(ax + swing * t);
        const isHand = i >= armLen - 3, isSkin = isHand || (sleeveShort && i > 5);
        R(xx - 1, top + 1 + i, 3, 1, isHand ? handC(-1) : isSkin ? skin[0] : sleeve[0]); D(xx + 1, top + 1 + i, isHand ? handC(1) : isSkin ? skin[1] : sleeve[1]);
        if (parka && !isHand) { D(xx - 2, top + 1 + i, pk); D(xx + 2, top + 1 + i, pk); if (i === armLen - 4) R(xx - 1, top + 1 + i, 3, 1, pk); }
      }
      const hx = Math.round(ax + swing), hy = top + armLen;
      if (P.cuffs && !sleeveShort) R(hx - 1, hy - 3, 3, 1, P.cuffs);
      if (P.prop === 'mallet') { R(hx + 1, hy - 9, 1, 12, '#6c3e22'); R(hx - 1, hy - 13, 6, 5, P.propColor || '#b03028'); }
      else if (P.prop === 'postits') R(hx, hy, 4, 4, '#f8e040');
      else if (P.prop === 'eyedrops') R(hx + 1, hy - 1, 2, 4, '#f4f8ff');
      else if (P.prop === 'phone') R(hx + 1, hy - 1, 2, 3, P.propColor || '#202028');
      else if (P.prop === 'stamps') { R(hx, hy - 4, 2, 4, '#6c3e22'); R(hx - 1, hy, 4, 2, P.propColor || '#c02828'); }
      if (P.armbands && !sleeveShort) R(hx - 1, hy - 8, 3, 5, P.armbands);
      if (P.bracelets) R(hx - 1, hy - 2, 3, 1, P.bracelets);
    }
    if (P.prop === 'folder') { const c = P.propColor || '#c0a060'; R(cx - 4, top + 6, 9, 3, c); R(cx - 4, top + 8, 9, 1, shade(c, -0.3)); }
  }

  function draw(ctx, anim, dir, frame) {
    g = ctx;
    const walkF = anim === 'walk' ? frame : 0, reach = anim === 'reach';
    const bob = anim === 'walk' && (frame === 1 || frame === 3) ? -1 : 0;
    ctx.save(); ctx.translate(0, bob);
    if (dir === 'right') { bodySide(walkF, reach, anim); headSide(anim, frame); }
    else { const back = dir === 'up'; legsFront(walkF, back); torsoFront(back, walkF, reach); headFront(back, anim, frame); }
    ctx.restore();
  }

  return {
    w: W, h: H, ox: cx, oy: feetY,
    headY: headTop - 4,
    hipY: waist, legLen,
    handY: top + torsoLen + 1, handX: (sw >> 1) + 2,
    hitW: Math.max(sw + 6, 17),
    // dónde está la cara en el lienzo de getFrame (con su margen de 1 px), para el marcador del duelo (12×10, de la
    // frente a la boca: engine/duel.js) y el retrato del móvil (24×18 ampliado ×3: engine/phone.js)
    cabeza: { duelo: [cx - 6 + 1, headTop + 2 + 1, 12, 10], movil: [cx - 12 + 1, headTop - 3 + 1, 24, 18] },
    anims: { idle: { frames: 2, fps: 0 }, walk: { frames: 4, fps: 8 }, talk: { frames: 3, fps: 9 }, reach: { frames: 1, fps: 0 } },
    dirs: ['down', 'up', 'right'],
    mirrorLeft: true,
    outline: p.outline === undefined ? '#140e1a' : p.outline,
    params: P,
    draw,
  };
}
