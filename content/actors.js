// REPARTO de «Becario al borde de un ataque de cierre» (biblia §2). ARCHIVO COMPARTIDO: no lo edita ningún autor de sala.
// Ids, nombres y colores de texto exactos de la biblia. La colocación en salas la hace cada sala
// (lógica: `actors: [{ id, when, handlers }]`; arte: `layout[id] = { at: [x, y, dir] }`).
// `murmurs` = murmullos de ambiente de §8.5 (el motor los reproduce al pasar el ratón 0,7 s o tras 20 s quieto).
// Hoja de contactos de todos: node tools/actors.mjs → tools/shots/actores.png
//
// ARTE (docs/ART_GUIDE.md §6): cada `doll` es el diseño del muñeco de silueta propia (engine/muneco-limpio.js; el motor
// lo genera, también para cada variante: `{ ...doll, ...variante.doll }`). Cada personaje con nombre se reconoce por
// SILUETA (alto, hombros, cintura, peinado o prenda exagerada) y por UN color dominante propio que no repite nadie.
// Solo Bruno viste de verde. La cafetera Gertrudis y el Lector Medio de cartón, pintados a mano en planos (aquí debajo).
//
//   personaje   silueta                                          color dominante
//   Bruno       flaco, remolino enorme, mochila, acreditación    PARKA cerrada VERDE VIVO con cuello alzado (el del cartel del título)
//   Celestino   bajo y redondo, gorra de plato, bigote, charreteras uniforme AZUL MARINO con dorados (bufanda del Ibex, roja con rayas verdes)
//   Yoli        menuda, coleta disparada con mechón rosa, gafas   abrigo ROSA FUCSIA
//   Teodoro     bajo y ancho, calvo, visera verde                 manta ROJA de cuadros grandes (camisa blanca, tirantes)
//   Aurora      bajita, moño alto con el boli rojo, gafas de leer chaqueta MORADA, mitones azules
//   Gervasio    el más ancho, barriga, cortinilla, nariz grande   abrigo MOSTAZA
//   Begoña      cardado en bola pelirrojo, gafas rojas, manguitos  abrigo AZUL ACIANO lavanda (lejos del celeste de Brais)
//   Pilar       atlética, cascos con micro, mazo de acreditaciones NEGRO de técnico con cordones AMARILLOS
//   Maripaz     melena rubia cardada el doble de ancha, mazo      traje NARANJA (la única sin abrigo)
//   Eutimio     grande, barbaza hasta el pecho, gafas con celo    camiseta BLANCA de manga corta
//   Íñigo       el más alto y estrecho, tupé, zapatillas blancas  traje AZUL ELÉCTRICO
//   Brais       flaco y caído, greñas, ojeras, cascos al cuello   sudadera CELESTE (piel pálida, sin verde)
//   Ramírez     ancho, calvo con bigote y gafas                   americana ROSA SALMÓN (el color de las páginas de Bolsa;
//                                                                 la chaqueta beige de la trama es la de su silla, no la que lleva)
//   Leoncio     mediano, delantal de dibujante con manchas         delantal TURQUESA
//   Anselmo     cuadrado: chaleco acolchado muy ancho, cinta      chaleco GRIS sobre camisa TEJA
//   Evaristo    delgado, canas con raya, lupa al cuello, lápiz    chaqueta de punto VAINILLA
//   Valentín    el segundo más alto, gafas redondas, cascos       americana GRANATE (cameo mudo)
//   Fermín      barba corta, raya al lado                         abrigo MARRÓN (Mercados)
//   Rogelio     bajo y estrecho, cejas caídas                     gabardina CAQUI (Mercados)
//   Jacinto     alto y con barriga, canas cortas, gafas, nariz    abrigo AZUL PETRÓLEO y corbata ROJA (Mercados)
//   (abuela Remedios: solo retrato en el móvil; su muñeco, por si acaso: vestido AZUL de lunares, moño blanco)
import { defineSprite } from '../engine/sprites.js';
import { munecoLimpio } from '../engine/muneco-limpio.js';
import { rect, px, hline } from '../engine/draw.js';
import { retratoAbuela, retratoEvaristo } from './lib/retratos.js';
import { tiny } from './rooms/art/lib-oficina.js';

// ------------------------------------------------------------------ Gertrudis (cafetera con LCD, §2.14), en planos
const GT = { ink: '#140e1a', cromo: '#c8ccd4', cromoSh: '#8c909c', cromoHi: '#eef0f4', negro: '#24222a', lcd: '#0a1a0c', verde: '#39ff14' };
const gertrudisSprite = defineSprite({
  w: 34, h: 44, ox: 17, oy: 43, headY: 2, hitW: 34,
  anims: { idle: { frames: 2, fps: 2 }, talk: { frames: 2, fps: 6 } },
  dirs: ['down'], outline: GT.ink, shadow: false,
  draw(g, anim, dir, frame) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(3, 4, 28, 34, GT.cromo); R(25, 4, 6, 34, GT.cromoSh); R(5, 4, 2, 34, GT.cromoHi);          // cuerpo: un tono, una sombra
    R(2, 2, 30, 3, GT.cromoSh); R(4, 0, 26, 2, GT.negro);                                       // calientatazas
    R(9, 0, 4, 2, '#f4f0e6'); R(15, 0, 4, 2, '#d03030'); R(21, 0, 4, 2, '#f4f0e6');               // tres tazas
    R(5, 6, 24, 10, GT.negro); R(6, 7, 22, 8, GT.lcd);                                          // la pantalla, grande
    for (let i = 0; i < 9; i++) if ((i * 7 + frame * 3) % 5 !== 0) R(7 + i * 2 + 1, 9, 1, 4, GT.verde);
    R(24, 17, 6, 6, '#f8e040');                                                                 // el pósit de Celestino
    R(7, 18, 3, 3, '#d03030'); R(12, 18, 3, 3, '#3a8ad8'); R(17, 18, 3, 3, GT.cromoHi);          // botones
    R(8, 24, 7, 4, GT.negro); R(19, 24, 7, 4, GT.negro);                                        // las dos boquillas
    R(9, 28, 5, 1, GT.cromoSh); R(20, 28, 5, 1, GT.cromoSh);
    R(9, 30, 4, 4, '#f4f0e6');                                                                  // la taza esperando
    R(4, 34, 26, 4, GT.cromoSh); R(3, 38, 28, 5, GT.negro);                                     // bandeja y peana
  },
});

// ------------------------------------------------------------------ el Lector Medio (§2.14, G5): cartón pluma, en planos
// Figura de cartón a tamaño natural del «lector medio» del focus group: jersey celeste, chinos, ficha en el pecho, el
// periódico en la mano, el altavocito con celo en el hombro y el gorro de Papá Noel. Canto blanco de cartón recortado.
// Variantes automáticas: normal / con la chaqueta beige de Ramírez (`chaqueta_en_lector`) / caído de cara, con la
// pegatina «Atrezo – Focus group 2014» (`lector_derribado`).
const LM = {
  skin: '#f4cca4', skinSh: '#d8a880', hair: '#7c5632', jersey: '#9fc0e2', jerseySh: '#7a9cc4', camisa: '#f8f8f2',
  chinos: '#d2bf92', chinosSh: '#ac9868', zapato: '#6e4c30', carton: '#cdbb8e', cartonSh: '#a8946a',
  ficha: '#fbfaf2', rojo: '#c83a3a', tinta: '#3a3a44', periodico: '#ece6d4', altavoz: '#5a5e68', celo: '#f4ecb0',
  chaq: '#c8b088', chaqSh: '#a08a68', gorro: '#d0302a', gorroSh: '#8a1c1c', borla: '#f8f4ec',
};
function lectorFront(g, jacket) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(6, 63, 20, 2, LM.cartonSh);                                                   // la pestaña de la base
  R(10, 41, 5, 19, LM.chinos); R(17, 41, 5, 19, LM.chinos); R(20, 41, 2, 19, LM.chinosSh);
  R(9, 59, 7, 3, LM.zapato); R(16, 59, 7, 3, LM.zapato);
  R(7, 18, 18, 24, LM.jersey); R(22, 18, 3, 24, LM.jerseySh); R(9, 17, 14, 1, LM.jersey);
  for (let i = 0; i < 4; i++) R(13 + i, 17 + i, 6 - 2 * i, 1, LM.camisa);
  R(4, 19, 4, 20, LM.jersey); R(4, 39, 4, 3, LM.skin); R(24, 19, 4, 18, LM.jerseySh);
  if (jacket) {
    R(5, 17, 22, 28, LM.chaq); R(24, 17, 3, 28, LM.chaqSh); R(2, 18, 4, 23, LM.chaq); R(2, 41, 4, 2, LM.skin); R(26, 18, 4, 21, LM.chaqSh);
    for (let i = 0; i < 8; i++) R(12 + (i >> 1), 17 + i, 8 - i, 1, LM.jersey);
    R(15, 25, 1, 19, LM.chaqSh); R(20, 34, 3, 2, LM.periodico);
  }
  R(14, 15, 4, 3, LM.skinSh);
  R(11, 4, 10, 11, LM.skin); R(12, 3, 8, 13, LM.skin); R(19, 4, 2, 11, LM.skinSh);           // cara de anuncio
  R(11, 2, 10, 3, LM.hair); R(10, 4, 2, 4, LM.hair); R(20, 4, 2, 3, LM.hair);
  R(13, 7, 2, 2, '#ffffff'); R(17, 7, 2, 2, '#ffffff'); R(14, 7, 1, 2, '#2a3a5a'); R(17, 7, 1, 2, '#2a3a5a');
  R(13, 11, 6, 2, '#ffffff'); R(13, 11, 6, 1, '#9a3a3a');                                    // la sonrisa, con dientes
  // [N3] el gorro de Papá Noel: plano rojo, ribete blanco, la punta caída y la borla (dentro del lienzo de 32×66)
  R(11, 0, 10, 3, LM.gorro); R(20, 1, 3, 2, LM.gorro); R(22, 2, 2, 3, LM.gorroSh);
  R(10, 3, 12, 2, LM.borla); R(23, 5, 3, 3, LM.borla);
  R(7, 15, 6, 5, LM.altavoz); R(6, 14, 8, 1, LM.celo); R(6, 20, 8, 1, LM.celo);               // el altavocito con celo
  R(11, 24, 11, 10, LM.ficha); R(12, 25, 9, 2, LM.rojo); R(12, 28, 8, 1, LM.tinta); R(12, 30, 6, 1, LM.tinta);   // la ficha
  R(22, 33, 8, 11, LM.periodico); R(23, 35, 6, 1, LM.tinta); R(23, 38, 5, 1, LM.chinosSh); R(24, 32, 4, 3, LM.skin);
}
const LECTOR_BORDE = '#f6eed6';   // el canto blanco del cartón recortado (su contorno: se lee como un recortable)
/** El gorro que sale rodando al caer (lo pinta drawExtra) y donde acaba: a los pies de Íñigo (Sala, inigo_sinergia [222, 122]). */
const GORRO = { r: LM.gorro, w: LM.borla };
const GORRO_FIN = [208, 120];
const lectorDePie = (jacket) => defineSprite({
  w: 32, h: 66, ox: 16, oy: 65, headY: 0, hitW: jacket ? 28 : 26,
  anims: { idle: { frames: 1, fps: 0 }, talk: { frames: 1, fps: 0 } },    // sonrisa congelada: no parpadea
  dirs: ['down'], outline: LECTOR_BORDE, shadow: true,
  draw(g) { lectorFront(g, jacket); },
});
// LA CAÍDA (clímax 7.4, Bruno lo empuja): tres fotogramas inclinados (`cae1`..`cae3`: 22°, 50°, 76°), girando sobre la
// esquina derecha de la base (8 px a la derecha de sus pies), y el cartón tumbado en el suelo (`caido`).
// La escena pone el flag local de sala `sala_amazonas_lector_cae` (1, 2, 3) y luego `lector_derribado`.
const CAE_PIVOT = [24, 64];                 // esquina derecha de la pestaña de la base, en coordenadas del dibujo de pie
function lectorInclinado(deg, jacket) {
  const W = 96, H = 78, PX = 34, PY = 70;   // el pivote cae en (PX, PY) del lienzo girado
  return defineSprite({
    w: W, h: H, ox: PX - (CAE_PIVOT[0] - 16), oy: PY + 1, headY: 0, hitW: 40,
    anims: { idle: { frames: 1, fps: 0 }, talk: { frames: 1, fps: 0 } },
    dirs: ['down'], outline: LECTOR_BORDE, shadow: false,
    draw(g) {
      const src = document.createElement('canvas'); src.width = 32; src.height = 66;
      const sg = src.getContext('2d'); lectorFront(sg, jacket);
      const d = sg.getImageData(0, 0, 32, 66).data;
      const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        // destino → origen (giro inverso, vecino más próximo: píxeles nítidos)
        const dx = x - PX, dy = y - PY;
        const sx = Math.round(dx * ca + dy * sa + CAE_PIVOT[0]), sy = Math.round(-dx * sa + dy * ca + CAE_PIVOT[1]);
        if (sx < 0 || sy < 0 || sx >= 32 || sy >= 66) continue;
        const i = (sy * 32 + sx) * 4;
        if (d[i + 3] < 128) continue;
        g.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; g.fillRect(x, y, 1, 1);
      }
    },
  });
}
const lectorCae = [22, 50, 76].map(deg => lectorInclinado(deg, false));
const lectorCaeChaqueta = [22, 50, 76].map(deg => lectorInclinado(deg, true));
// crítica 3 §9.9 · la señal del empujón: ganado D4 y antes de caer, el cartón se tambalea solo hacia donde caerá (4° y 2°
// sobre la misma esquina de la base) un instante cada pocos segundos. Situación, no texto: pide un empujoncito.
// ENMIENDA E5 §2.6: un tercer fotograma (8°, `tamb3`/`tamb3j`) que acompaña el `sfx('crujido')` de la Sala.
const lectorTambalea = [4, 2, 8].map(deg => lectorInclinado(deg, false));
const lectorTambaleaChaqueta = [4, 2, 8].map(deg => lectorInclinado(deg, true));
export const TAMBALEO = { cada: 3200, frames: [4, 0, 8, 0, 4, 0, 2, 0], ms: 160 };   // cada 3,2 s: ocho fotogramas de 160 ms
/** Fotograma del tambaleo en el instante `t` (null = de pie, quieto). */
export function tambaleo(t) {
  const k = Math.floor(((Number(t) || 0) % TAMBALEO.cada) / TAMBALEO.ms);
  const deg = TAMBALEO.frames[k];
  return deg === 4 ? 'tamb1' : deg === 2 ? 'tamb2' : deg === 8 ? 'tamb3' : null;
}
// Caído de cara en el suelo, a la derecha de donde estaba (la cabeza a la derecha; el actor queda en el CENTRO del
// cartón: la escena lo recoloca al caer, `xCaido()` en content/escenas/climax.js): el reverso de cartón crudo en planos,
// el puntal plegado, el altavoz boca abajo y la pegatina «ATREZO · FOCUS GROUP 2014» (el texto lo pinta drawExtra a 1:1,
// sin escalar, para que se lea).
const lectorCaido = defineSprite({
  w: 78, h: 14, ox: 39, oy: 12, headY: -4, hitW: 72,
  dirs: ['down'], outline: LECTOR_BORDE, shadow: false,
  draw(g) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(3, 4, 70, 8, LM.carton); R(3, 10, 70, 2, LM.cartonSh);                  // el tablero, de canto: un tono y su sombra
    R(64, 2, 11, 9, LM.carton); R(73, 3, 2, 8, LM.cartonSh);                  // la cabeza (reverso)
    R(2, 7, 6, 5, LM.zapato);                                                  // punteras
    R(8, 4, 6, 7, LM.cartonSh);                                                // la pestaña de la base
    R(44, 3, 3, 8, LM.cartonSh);                                               // el puntal plegado
    R(18, 3, 25, 8, LM.ficha);                                                 // la pegatina (el texto, en drawExtra)
    R(54, 4, 6, 5, LM.altavoz); R(52, 6, 10, 1, LM.celo);                     // el altavoz boca abajo, con su celo
  },
});

// ------------------------------------------------------------------ el teléfono rojo de Teodoro (7.3a y «Benita. Tira.»)
/** Auricular rojo de baquelita, vertical, con la parte de oír arriba (x, y = esquina superior izquierda, 4x11). */
export function auricularRojo(g, x, y) {
  rect(g, x, y, 4, 3, '#c83a3a'); rect(g, x + 1, y + 3, 2, 5, '#a82a2a'); rect(g, x, y + 8, 4, 3, '#c83a3a');   // oído, mango y boca
  px(g, x - 1, y + 1, '#4a1010'); px(g, x - 1, y + 9, '#4a1010');
}
/** Cable rizado de (x0, y0) a (x1, y1): espiral de píxeles oscuros con brillos rojos. */
export function cableRizado(g, x0, y0, x1, y1) {
  const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i++) {
    const k = i / n, sag = Math.sin(k * Math.PI) * 4;
    const x = Math.round(x0 + (x1 - x0) * k), y = Math.round(y0 + (y1 - y0) * k + sag);
    px(g, x + ((i & 1) ? 1 : 0), y, (i % 3) ? '#8a2020' : '#e05040');
  }
}

/** plan §8.2: «Mirar a Bruno» dice la meta actual en su voz (objetivo de la sala, content/pistas.js). E6 §6.4: también
 *  «Hablar con Bruno». Sin meta, la de reserva (no es un murmullo: se queda, E6 §4.3). */
const metaBruno = async (api) => { await api.say(api.objetivo.meta() || 'Respondo a todos. Por fin algo que sé hacer.'); };
/** E6 §6.5 (N8): Valentín con un casco quitado (variante `casco_fuera`, api.vestir): el auricular izquierdo, en la mano,
 *  a la altura del pecho; la diadema le queda torcida sobre la oreja derecha. Gesto, no palabra. */
const CASCO = '#d4d8e2', CASCO_LUZ = '#ffffff';   // cascos blancos: se distinguen del pelo oscuro
function cascoEnLaMano(g, a, t, c) {
  if (a.variante !== 'casco_fuera' || !c || !c.box) return;
  const b = c.box, s = c.s || 1, izq = a.dir === 'left';
  const hx = Math.round(izq ? b.x + b.w * 0.18 : b.x + b.w * 0.72), hy = Math.round(b.y + b.h * 0.42);
  const w = Math.max(2, Math.round(2 * s)), h = Math.max(3, Math.round(3 * s));
  g.fillStyle = CASCO; g.fillRect(hx, hy, w, h);
  g.fillStyle = CASCO_LUZ; g.fillRect(hx, hy, 1, 1);
  g.fillStyle = CASCO; g.fillRect(hx + (izq ? w : -1), hy - Math.max(1, Math.round(s)), 1, Math.max(1, Math.round(s)));   // el cable
}

const REPARTO = {
  // ---------------------------------------------------------------- protagonista
  bruno: {
    name: 'Bruno', color: '#FFFFFF', speed: 66, defaultVerb: 'mirar',
    doll: {
      skin: '#f0bc90', hair: '#7a4020', hairStyle: 'cowlick', cejas: 'altas', coat: '#2ec44a', shirt: '#f4f2ea',
      badge: '#e02828', backpack: '#2c3a5c', pants: '#2a3458', shoes: '#f0ece0', alto: 1, hombros: 12, cintura: 10,
      parka: true,
    },
    // plan §4.3: con la chaqueta de Ramírez puesta (flag `bruno_con_chaqueta`, o api.vestir('bruno', 'con_chaqueta'))
    // E2 §4.2.3: el adhesivo «SU ANUNCIO AQUÍ» de Maripaz en la espalda (flag `bruno_con_banner`: lo pone P4 al ganar D1,
    // lo quita Aurora, P3). Se combina con la chaqueta: la chaqueta manda en la ropa y el adhesivo va encima, en la
    // espalda (`con_chaqueta_banner`). Se ve de espaldas y de perfil (de frente, no).
    variants: {
      // (con la chaqueta de Ramírez, sin el abrigo: la chaqueta tiene que verse)
      con_chaqueta: { doll: { jacket: '#c8b48a', backpack: null, badge: null, cuffs: '#c8b48a', coat: null } },
      con_banner: { doll: { backSign: '#ffffff' } },
      con_chaqueta_banner: { doll: {
        jacket: '#c8b48a', backpack: null, badge: null, cuffs: '#c8b48a', backSign: '#ffffff', coat: null,
      } },
      // epílogo (§9): la bufanda del Ibex que le enrolla Celestino (la de Celestino: roja con rayas verdes)
      con_bufanda: { doll: { scarf: '#d8302a', scarfStripe: '#2a8a3a' } },
    },
    variant: (v) => {
      const chaqueta = v.flag('bruno_con_chaqueta') && v.has('chaqueta_ramirez'), banner = !!v.flag('bruno_con_banner');
      return chaqueta ? (banner ? 'con_chaqueta_banner' : 'con_chaqueta') : (banner ? 'con_banner' : null);
    },
    // plan §8.2: «Mirar a Bruno» dice la meta actual en su voz (objetivo de la sala, content/pistas.js)
    // E6 §6.4: «Hablar con Bruno» = «Mirar a Bruno» (la meta): nunca calla
    handlers: {
      mirar: metaBruno,
      hablar: metaBruno,
      'usar:tarjeta_becario': 'Me identifico. Me reconozco. Es más de lo que hace el torno.',
    },
  },

  // ---------------------------------------------------------------- PNJ
  celestino: {
    name: 'Celestino', color: '#E8C170', speed: 50,
    doll: {
      skin: '#dca07a', hair: '#d4d4da', hairStyle: 'short', mustache: true, cejas: 'pobladas', nariz: 'grande',
      hat: 'cap', hatColor: '#26305e', capBand: '#e8c040', coat: '#26305e', shirt: '#eceae0', epaulettes: '#e8c040',
      scarf: '#d8302a', scarfStripe: '#2a8a3a', earpiece: '#202020', pocketItem: '#2a2a30', pocketKind: 'radio',
      pants: '#3a3e4c', shoes: '#18181c', alto: 0.9, hombros: 15, cintura: 16, barriga: 2,
    },
    variants: { sin_bufanda: { doll: { scarf: null, scarfStripe: null } } },   // epílogo: se la ha dado a Bruno
    // E6 §4.3: fuera las copias que la sala ya declara en su `placement` (el motor usa la de la sala)
    murmurs: [],   // [P15] t4: los suyos viven en el Vestíbulo (vestibulo.js); fuera dos de aquí que no recoge ningún guion
    // mastica chicle de menta sin parar: de vez en cuando, una pompa rosa (solo de frente)
    drawExtra(g, a, t, c) {
      if (a.dir !== 'down' || !c) return;
      const ph = (t + 1500) % 7200;
      if (ph > 3000) return;
      const r = Math.round((1 + (ph / 2700) * 3.4) * c.s * 0.9), x = Math.round(a.x + 1 * c.s), y = Math.round(c.box.y + 15 * c.s);
      g.fillStyle = ph < 2700 ? '#ff9ac8' : '#ffc8e0';
      if (ph < 2700) { g.fillRect(x - r + 1, y - r, Math.max(1, 2 * r - 2), 2 * r + 1); g.fillRect(x - r, y - r + 1, 2 * r + 1, Math.max(1, 2 * r - 1)); g.fillStyle = '#ffd8ea'; g.fillRect(x - r + 1, y - r + 1, 1, 1); }
      else { g.fillRect(x - 5, y - 3, 2, 1); g.fillRect(x + 4, y - 4, 2, 1); g.fillRect(x - 1, y - 6, 1, 2); g.fillRect(x - 3, y + 2, 2, 1); g.fillRect(x + 3, y + 2, 2, 1); }
    },
  },
  yoli_tendencias: {
    name: 'Yoli', color: '#FF78B8', speed: 70,
    doll: {
      skin: '#f4c8a4', hair: '#2a1610', hairStyle: 'highponytail', hairStreak: '#ff4aa8', cejas: 'altas',
      glasses: 'thick', glassesColor: '#140e12', coat: '#ec3c94', shirt: '#4a5a80', pants: '#2a2a3a', shoes: '#f4f4f4',
      prop: 'eyedrops', alto: 0.9, hombros: 11, cintura: 9,
    },
    murmurs: ['Ahí al lado imprimen lo que yo publiqué ayer.'],   // E5 C99 · E6 §4.3: las otras dos viven en pecera.js
  },
  teodoro_cuerpodoce: {
    // No habla: lo que dice sale en una HOJA del fax ([N-FAX], engine/hoja.js; sin prefijo). Solo habla en voz alta al
    // teléfono rojo.
    name: 'Teodoro', color: '#D9CFA6', speed: 44,
    doll: {
      skin: '#eab896', hair: '#f4f4f4', hairStyle: 'balding', cejas: 'pobladas', nariz: 'grande', shirt: '#f8f6f0',
      suspenders: '#c01c1c', cuffs: '#202848', hat: 'visor', hatColor: '#22a04a', pocketItem: '#e0b030',
      pocketKind: 'ruler', pants: '#3a3a48', shoes: '#6a3a2a', manta: ['#e0402c', '#7a1818'], alto: 0.84, hombros: 15,
      cintura: 14,
    },
    murmurs: null,   // [N-FAX] su murmullo («AL OTRO LADO DEL LATÓN…») es una hoja: vive en el objeto `fax` de catacumba.js
    // escena 7.3a: con el teléfono rojo descolgado (la escena pone `auricular` en el actor), el auricular en la oreja
    // y el cable rizado que baja hasta el teléfono de su mesa (catacumba, x≈141 y≈80)
    drawExtra(g, a, t, c) {
      if (!a.auricular || !c) return;
      const hx = Math.round(a.x - 9 * c.s), hy = Math.round(c.box.y + 5 * c.s);
      auricularRojo(g, hx, hy);
      cableRizado(g, hx + 1, hy + 10, 141, 80);
    },
  },
  aurora_galerada: {
    name: 'Aurora', color: '#FF8A7A', speed: 48,
    doll: {
      skin: '#f4cca8', hair: '#d4d4dc', hairStyle: 'bun', hairPencil: '#e8201c', cejas: 'enfadadas', glasses: 'half',
      glassesColor: '#2a1a14', glassesChain: '#d8b850', lipstick: '#b02848', jacket: '#7a2cc8', shirt: '#f4ece4',
      skirt: '#3a2a4a', shoes: '#2a1a20', mitones: '#4a8ad0', scarf: '#e0d0a8', alto: 0.84, hombros: 11, cintura: 9,
    },
    murmurs: ['«Detrás mío». Ha dicho «detrás mío». En esta planta.', 'Una tilde. Solo pido una tilde.',
      'Por esa puerta entra la web. No se limpia los pies.'],   // E5 C100
  },
  gervasio_acta: {
    name: 'Gervasio', color: '#AEC6E6', speed: 52,
    doll: {
      skin: '#e6a88a', hair: '#3a2e2e', hairStyle: 'combover', cejas: 'tristes', nariz: 'grande', coat: '#d09a2c',
      jacket: '#4a4c56', shirt: '#e8ecf4', tie: '#b01c2c', pocketItem: '#202028', pocketKind: 'phones', prop: 'folder',
      propColor: '#f0e0b0', pants: '#4a4c56', shoes: '#1a1a1e', alto: 0.94, hombros: 17, cintura: 21, barriga: 3,
    },
    murmurs: [],   // E6 §4.3: los suyos viven en cada sala (Vending, Despachos, Sala); «Diecinueve años. Ni un marrón…», fuera
  },
  begona_triplicado: {
    name: 'Begoña', color: '#C0A2F6', speed: 46,
    doll: {
      skin: '#eab894', hair: '#c0441c', hairStyle: 'bouffant', cejas: 'altas', glasses: 'thick', glassesColor: '#d02020',
      lipstick: '#c03040', earrings: '#e8c040', coat: '#9a86ec', shirt: '#f4eef8', armbands: '#2a2a34', prop: 'stamps',
      propColor: '#d02828', skirt: '#4a3a5a', shoes: '#2a1a24', alto: 0.88, hombros: 12, cintura: 13, barriga: 1,
    },
    murmurs: [],   // E6 §4.3: viven en administracion.js
  },
  // EVENTOS (problema 8): Pilar Escaleta. Negro de equipo técnico, cascos con micro, walkie al cinto, la escaleta en
  // una carpeta, seis acreditaciones al cuello y cinta americana en la muñeca. Todo está «a cinco minutos de empezar».
  pilar_escaleta: {
    name: 'Pilar', color: '#A8F07A', speed: 80,
    doll: {
      skin: '#d8a07a', hair: '#2a1a12', hairStyle: 'parted', cejas: 'enfadadas', headset: '#f0f0f0', shirt: '#26242c',
      badges: 4, badge: '#ffcc00', prop: 'folder', propColor: '#f4f4f0', beltRadio: '#3a3a44', bracelets: '#b8b8c4',
      pants: '#1c1c22', shoes: '#4a4a54', alto: 1, hombros: 14, cintura: 10,
    },
    murmurs: [],   // E6 §4.3: vive en eventos.js
  },
  maripaz_remitido: {
    name: 'Maripaz', color: '#FF8A60', speed: 56,
    doll: {
      skin: '#f4c49c', hair: '#ffd84a', hairStyle: 'mane', cejas: 'altas', lipstick: '#e01c5a', jacket: '#ff6a1c',
      skirt: '#ff6a1c', shirt: '#fff4e8', headset: '#2a2a30', earrings: '#ffd040', bracelets: '#ffd040', prop: 'mallet',
      propColor: '#c01c28', shoes: '#c01c40', alto: 0.98, hombros: 12, cintura: 9,
    },
    // E2 §4.4: cada píxel es espacio publicitario (uno por visita)
    murmurs: ['Entre línea y línea todavía cabe un banner. Lo he medido.', 'Si la noticia se ve demasiado, se le pone un vídeo encima.',
      'En la planta 2 hay calefacción. La paga Comercial.', 'Hidrovoltia manda jamones. Quien manda jamones compra robapáginas.'],   // [N6] [N12]
  },
  paco_ticket: {
    name: 'Eutimio', color: '#92C0FF', speed: 50,
    doll: {
      skin: '#f0dccc', hair: '#5a3a22', hairStyle: 'messy', beard: 'long', cejas: 'pobladas', glasses: 'square',
      glassesColor: '#1a1a1a', glassesTape: '#ffffff', shirt: '#eeeeea', emblem: '#2a62d0', keys: '#a8acb4',
      pants: '#34343e', shoes: '#2a2a2a', sleeves: 'short', alto: 1.02, hombros: 17, cintura: 18, barriga: 2,
    },
    murmurs: [],   // E6 §4.3: viven en cpd.js
  },
  inigo_sinergia: {
    name: 'Íñigo', color: '#FFD23F', speed: 64,
    doll: {
      skin: '#ecbc94', hair: '#140e0c', hairStyle: 'quiff', cejas: 'normal', jacket: '#2244d0', pants: '#2244d0',
      shirt: '#ffffff', shoes: '#ffffff', prop: 'postits', alto: 1.12, hombros: 11, cintura: 8,
    },
    // [P12] en el clímax (Acto III) lleva un walkie de Eventos en el cinturón: siembra el inserto de Pilar
    variants: { walkie: { doll: { beltRadio: '#26262e' } } },
    variant: (v) => (v.flag('acto_3_iniciado') ? 'walkie' : null),
    murmurs: [],   // E6 §4.3: viven en pajarera.js (y la Sala declara los suyos)
  },
  ruben: {
    name: 'Brais', color: '#B6FF4D', speed: 58,
    doll: {
      skin: '#f2dcd0', hair: '#5a4632', hairStyle: 'messy', cejas: 'tristes', eyebags: true, shirt: '#4cc4f0',
      hood: '#4cc4f0', neckphones: '#1a1a1e', crumbs: '#f8e0a0', pants: '#3a3c48', shoes: '#6a6a70', alto: 0.9,
      hombros: 10, cintura: 9,
    },
    // solo murmura mientras sigue en el armario 27
    murmurs: (v) => (!v.flag('ruben_libre') ? ['UN BECARIO ENCUENTRA UN ARMARIO. EL ARMARIO, OCUPADO.', '¿Hay alguien? ¿Me traéis algo de comer?'] : null),
  },
  abuela_remedios: {
    // SOLO TELÉFONO: nunca se coloca en una sala. Habla por el primer plano del móvil (api.phone.open / api.phone.say):
    // `portrait` es el retrato animado (content/lib/retratos.js) que sale en la pantalla del móvil de Bruno.
    name: 'Abuela Remedios', color: '#FFC2D9', hotspot: false, portrait: retratoAbuela,
    doll: {
      skin: '#f0c8a8', hair: '#f4f4f4', hairStyle: 'bun', glasses: 'round', glassesColor: '#8a6a5a', cejas: 'altas',
      jacket: '#6a90d0', shirt: '#f4ecf0', skirt: '#6a90d0', prop: 'phone', propColor: '#e060c0', shoes: '#5a4050',
      alto: 0.82, hombros: 11, cintura: 11,
    },
  },
  ramirez: {
    // Ramírez, el de Bolsa: solo en la escena poscréditos (§7.5). La biblia no fija su color.
    name: 'Ramírez', color: '#F2C060', speed: 50,
    doll: {
      skin: '#d89a70', hair: '#9a9aa4', hairStyle: 'balding', mustache: true, glasses: 'square', glassesColor: '#2a2a2a',
      jacket: '#f0968a', shirt: '#f4f2ea', tie: '#2a3a6a', pants: '#4a3a30', shoes: '#2a1a14', alto: 0.98, hombros: 16,
      cintura: 18, barriga: 3,
    },
  },

  // ---------------------------------------------------------------- ADENDA §1: reparto nuevo (guiños de la casa)
  // Criterio de tacto (adenda 0.1): sprites SOLO por ropa y atrezo. Ids, nombres y colores = adenda 1 y 11.2.
  leoncio_quesitos: {
    // Jefe de Infografía (pecera, 180-260 px). Delantal de dibujante con manchas de rotulador de colores, compás en el
    // bolsillo del pecho, carpeta de cartulinas bajo el brazo y un quesito de cartulina prendido como una medalla.
    // Sus rótulos (Herminia) salen en el mismo color.
    name: 'Leoncio', color: '#3CE0C6', speed: 56,
    doll: {
      skin: '#e4b894', hair: '#4a3a30', hairStyle: 'short', cejas: 'tristes', shirt: '#f2e6d0', sleeves: 'short',
      delantal: '#18b0a0', manchas: ['#e0508c', '#f0d030', '#4080f0', '#e0508c'], emblem: '#f0d030',
      pocketItem: '#c8ccd4', pocketKind: 'ruler', prop: 'folder', propColor: '#e8d49a', scarf: '#d8a040',
      pants: '#4e4a58', shoes: '#3a2e26', alto: 0.98, hombros: 13, cintura: 12,
    },
    murmurs: [],   // E2 §2.5 · E6 §4.3: viven en pecera.js
  },
  anselmo_monolito: {
    // E2 §2.6: único personaje de Desarrollo (con el coro): director y dueño del tablero (hereda lo de Nemesio).
    // Director de Desarrollo (pecera, 560-610 px). Chaleco acolchado gris con muchos bolsillos, un rollo de cinta de
    // carrocero colgado del cinturón como una pistolera (`keys`, color cinta), un archivador bajo el brazo.
    name: 'Anselmo', color: '#E496FF', speed: 54,
    doll: {
      skin: '#dcae88', hair: '#2a2228', hairStyle: 'short', cejas: 'pobladas', shirt: '#b84a24', vest: '#8e959e',
      keys: '#f0dc90', prop: 'folder', propColor: '#2f4f96', pants: '#4c4c3c', shoes: '#34281c', alto: 0.98, hombros: 20,
      cintura: 18,
    },
    murmurs: [],   // E2 §2.5 · E6 §4.3: viven en pecera.js
  },
  evaristo_salvedad: {
    // Director de Controlling y Financiero (administracion; epílogo, vestibulo). Chaqueta de punto gris perla abrochada,
    // corbata con estampado de comas diminutas, lupa colgada de un cordón, lápiz bicolor y un inalámbrico en la mano.
    // En globos: EVARISTO. En el clímax solo suena por el teléfono de conferencias (sin sprite).
    name: 'Evaristo', color: '#F0F0A8', speed: 46, portrait: retratoEvaristo,
    doll: {
      skin: '#e8c4a4', hair: '#c4c6cc', hairStyle: 'parted', cejas: 'altas', nariz: 'grande', jacket: '#e6d68a',
      shirt: '#f4f2ea', tie: '#33427a', tieDots: '#f2ecc4', loupe: '#e0c050', pencil: true, prop: 'phone',
      propColor: '#f0f0f2', pants: '#54545e', shoes: '#2e2420', alto: 0.96, hombros: 11, cintura: 10,
    },
    murmurs: ['Coma. Coma. Punto y coma. Esto es un punto y coma disfrazado.', 'Cláusula 12... sigue ahí. Bien. Buenas noches, cláusula 12.', '(al teléfono) No, no es urgente. Solo es importante. No es lo mismo.', 'Plaza 3, sucesión en disputa. Tres herederos. Ningún coche.'],
  },
  valentin_reticula: {
    // Cameo: director de Diseño y Producto (cpd, mesa plegable entre los armarios 24 y 25). Alto, sin barba, con gafas,
    // atlético sin llegar a muy musculado; moderno y muy bien vestido: americana de buen corte verde botella, camiseta
    // blanca lisa, pantalón negro pitillo, zapatillas blancas y reloj. Prendas y colores a confirmar por el retratado.
    name: 'Valentín', color: '#C0E8FF', speed: 62,
    doll: {
      skin: '#eac4a2', hair: '#2c2422', hairStyle: 'short', glasses: 'round', glassesColor: '#0a0a10', shirt: '#f8f8fa',
      jacket: '#8c1c3c', pants: '#202028', shoes: '#f6f6f6', bracelets: '#c4c8d0', headphones: CASCO, scarf: '#202028',
      alto: 1.1, hombros: 14, cintura: 10,
    },
    // E6 §6.5 (N8): `api.vestir(V, 'casco_fuera')` mientras espera la pregunta de Bruno; `api.vestir(V, null)` al volver
    variants: { casco_fuera: { doll: { headphones: null, earpiece: CASCO } } },
    drawExtra: cascoEnLaMano,
    murmurs: [],   // cameo MUDO (orden del dueño): solo «Está en la bandeja.» en su escena (pecera.js)
  },

  // ---------------------------------------------------------------- ADENDA §1/11.2: presencias SIN sprite
  // Son actores solo para tener nombre y color al hablar (`api.sayAs`): NUNCA se colocan en una sala (el hotspot que
  // las representa es un objeto de la sala con el mismo id, o un objeto cercano). Para que el texto salga encima de
  // su objeto usa `api.sayFrom('<objeto>', texto)`, que toma el `color` del objeto (declarado igual en el stub).
  custodia_precinto: { name: 'Custodia', color: '#A0A0FF', hotspot: false, presence: 'manos bajo una persiana metálica (Secretaría de Redacción, en la Redacción)', doll: {} },
  tadeo_adjunto: { name: 'Tadeo', color: '#FFCC99', hotspot: false, presence: 'portátil (Marketing y Comercial) y correo del móvil (RV:; E2: ya no son avisos)', doll: {} },
  coro_desarrollo: { name: 'CORO', color: '#7FFFD4', hotspot: false, presence: 'los tres devs, a la vez', doll: {} },
  dev_1: { name: 'DEV 1', color: '#7FFFD4', hotspot: false, presence: 'del coro: indignado', doll: {} },
  dev_2: { name: 'DEV 2', color: '#7FFFD4', hotspot: false, presence: 'del coro: más indignado', doll: {} },
  dev_3: { name: 'DEV 3', color: '#7FFFD4', hotspot: false, presence: 'del coro: solo dice «No.»', doll: {} },
  altavoz_ibex: { name: 'ALTAVOZ', color: '#CCCCCC', hotspot: false, presence: 'voz de objeto (vestibulo)', doll: {} },

  // [P3] plan §4.4 / §10.2: los tres de Mercados (muñeco genérico recoloreado: camisas beige, gris y azul; uno con
  // barba). Estampida en la Sala Amazonas (P4); `mercados_1` se esconde después en la cola del microondas del Vending (P3).
  mercados_1: {
    name: 'Fermín Plazofijo',   // E5 X01 (§5.2: miedo a que algo se mueva)
    color: '#7CF0C8', speed: 64,
    doll: {
      skin: '#e4b08c', hair: '#4a3626', hairStyle: 'parted', beard: 'full', shirt: '#d8c49a', tie: '#5a4a3a',
      coat: '#7a4a2a', scarf: '#b03030', pants: '#5a5650', shoes: '#2a2420', alto: 1, hombros: 14, cintura: 13,
    },   // [N1] bufanda
  },
  mercados_2: {
    name: 'Rogelio Diferido',   // E5 X02 (siempre con retraso)
    color: '#6EA0FF', speed: 64,
    doll: {
      skin: '#f0c4a0', hair: '#2a2420', hairStyle: 'short', cejas: 'tristes', shirt: '#a8acb4', tie: '#2a3a5a',
      coat: '#b4a07a', scarf: '#3a5a8a', pants: '#3a3c44', shoes: '#1a1a1e', alto: 0.9, hombros: 11, cintura: 9,
    },   // [N1] bufanda
  },
  mercados_3: {
    name: 'Jacinto Dividendo',   // E5 X03 (quiere cobrar dos veces)
    color: '#FF7EC0', speed: 64,
    doll: {
      skin: '#d8a07a', hair: '#c8c8cc', hairStyle: 'short', glasses: 'square', glassesColor: '#2a2a2a',
      nariz: 'grande', shirt: '#7a9ac8', tie: '#c01c28', coat: '#2c5a74', scarf: '#d8d0b8', pants: '#3a3a42', shoes: '#2a1a14',
      alto: 1.06, hombros: 16, cintura: 18, barriga: 3,
    },   // [N1] bufanda
  },
  // [P4] plan §7.7: Colchones Siestatón al teléfono (derrota de D1). Solo voz por el móvil; su retrato es un colchón.
  siestaton: { name: 'Siestatón', color: '#9FD0FF', hotspot: false, presence: 'voz por teléfono (derrota de D1)', doll: {},
    portrait(g, w, h, st) {
      rect(g, 0, 0, w, h, '#1c2a48');
      for (let y = 4; y < h; y += 9) hline(g, 0, y, w, '#22345a');
      const t = st.t || 0, cx = w >> 1, by = h - 12;
      rect(g, cx - 26, by - 10, 52, 13, '#e8eef8'); hline(g, cx - 26, by - 10, 52, '#ffffff'); hline(g, cx - 26, by + 2, 52, '#9aa8c4');
      for (let x = cx - 22; x < cx + 24; x += 8) { px(g, x, by - 5, '#9aa8c4'); px(g, x + 4, by - 2, '#9aa8c4'); }
      rect(g, cx - 24, by - 15, 14, 5, '#ffffff'); hline(g, cx - 24, by - 11, 14, '#c8d2e4');
      const z = Math.floor(t / 600) % 3;
      for (let i = 0; i <= z; i++) { const zx = cx + 10 + i * 7, zy = by - 22 - i * 7; hline(g, zx, zy, 4, '#ffffff'); px(g, zx + 2, zy + 1, '#ffffff'); px(g, zx + 1, zy + 2, '#ffffff'); hline(g, zx, zy + 3, 4, '#ffffff'); }
    } },

  // ---------------------------------------------------------------- objetos con carácter (§2.14)
  gertrudis: {
    // LCD verde, SIEMPRE EN MAYÚSCULAS. Es un actor para que su texto salga encima con su color.
    name: 'Gertrudis', color: '#39FF14', sprite: gertrudisSprite, scale: 1.5, defaultVerb: 'hablar',
    murmurs: ['PRECALENTANDO RENCOR...', 'SE ME ACERCAN A CALENTARSE LAS MANOS. SALUDAR, NO SALUDA NADIE.'],   // [N6]
  },
  lector_medio: {
    // El Lector Medio (§2.14): solo reproduce su grabación (#E8C8A8; antes #CCCCCC, que se confundía con Gervasio): «A mí lo que me interesa es la economía. Y ahorrar.»
    // Variantes automáticas: con la chaqueta de Ramírez (chaqueta_en_lector) y caído (lector_derribado).
    name: 'Lector Medio', color: '#E8C8A8', defaultVerb: 'mirar', speed: 1,
    sprite: lectorDePie(false),
    // E5 M22 / §5.4: antes del clímax no habla ni lleva globo (asiente en silencio); su frase se guarda para el clímax
    murmurs: [],
    variants: {
      chaqueta: { sprite: lectorDePie(true) },
      caido: { sprite: lectorCaido },
      cae1: { sprite: lectorCae[0] }, cae2: { sprite: lectorCae[1] }, cae3: { sprite: lectorCae[2] },
      cae1j: { sprite: lectorCaeChaqueta[0] }, cae2j: { sprite: lectorCaeChaqueta[1] }, cae3j: { sprite: lectorCaeChaqueta[2] },
      tamb1: { sprite: lectorTambalea[0] }, tamb2: { sprite: lectorTambalea[1] }, tamb3: { sprite: lectorTambalea[2] },
      tamb1j: { sprite: lectorTambaleaChaqueta[0] }, tamb2j: { sprite: lectorTambaleaChaqueta[1] }, tamb3j: { sprite: lectorTambaleaChaqueta[2] },
    },
    variant: (v) => {
      if (v.flag('lector_derribado')) return 'caido';
      const k = Number(v.flag('sala_amazonas_lector_cae')) || 0;          // clímax: fotogramas de la caída
      if (k >= 1 && k <= 3) return 'cae' + k + (v.flag('chaqueta_en_lector') ? 'j' : '');
      // crítica 3 §9.9: tras ganar D4 se tambalea (pide el empujón); la escena de la caída manda en cuanto empieza
      const tb = v.flag('duelo_inigo_ganado') ? tambaleo(v.t) : null;
      if (tb) return tb + (v.flag('chaqueta_en_lector') ? 'j' : '');
      return v.flag('chaqueta_en_lector') ? 'chaqueta' : null;
    },
    // la pegatina del reverso, legible (a escala 1, sin el escalado de la perspectiva)
    drawExtra(g, a, t, c) {
      if (!c || !a.variants || !c.sprite || c.sprite !== a.variants.caido) return;
      const x0 = Math.round(a.x + (18 - 39) * c.s), y0 = Math.round(a.y + (3 - 12) * c.s);
      const w = Math.max(26, Math.round(25 * c.s) + 2);
      g.fillStyle = '#fbfaf2'; g.fillRect(x0 - 1, y0 - 1, w, 9);
      g.fillStyle = '#b9b1a0'; g.fillRect(x0 - 1, y0 + 7, w, 1);
      tiny(g, 'ATREZO', x0 + 1, y0 + 1, '#c83a3a');
      // [N3] el gorro sale rodando hasta los pies de Íñigo (su sitio en la Sala, x 222): desde la cabeza del cartón, en
      // 0,8 s, dando tumbos; luego se queda ahí (Navidad, tanda 4: antes se quedaba quieto junto a la cabeza)
      const gx0 = a.x + 44 * c.s, gy0 = a.y - 4 * c.s;
      if (a.gorroT0 == null) a.gorroT0 = t;
      const k = Math.max(0, Math.min(1, (t - a.gorroT0) / 800)), e = 1 - (1 - k) * (1 - k);
      const gx = Math.round(gx0 + (GORRO_FIN[0] - gx0) * e), gy = Math.round(gy0 + (GORRO_FIN[1] - gy0) * e - Math.abs(Math.sin(k * Math.PI * 3)) * 2 * (1 - k));
      if (k < 1 && Math.floor(k * 10) % 2) {                         // del revés (rodando): la borla a la izquierda
        g.fillStyle = GORRO.r; g.fillRect(gx + 2, gy, 6, 3); g.fillRect(gx - 1, gy + 1, 3, 2);
        g.fillStyle = GORRO.w; g.fillRect(gx + 2, gy + 2, 7, 2); g.fillRect(gx - 2, gy + 2, 2, 2);
      } else {
        g.fillStyle = GORRO.r; g.fillRect(gx, gy, 6, 3); g.fillRect(gx + 5, gy + 1, 3, 2);
        g.fillStyle = GORRO.w; g.fillRect(gx - 1, gy + 2, 7, 2); g.fillRect(gx + 7, gy + 2, 2, 2);
      }
    },
  },
};

// cada muñeco, ya generado (engine/muneco-limpio.js): el motor, los planos detalle y las capturas usan el MISMO sprite
// (las presencias sin muñeco —`doll: {}`— no tienen sprite propio)
for (const def of Object.values(REPARTO)) {
  if (def.sprite || !def.doll || !Object.keys(def.doll).length) continue;
  def.sprite = munecoLimpio(def.doll);
  for (const v of Object.values(def.variants || {})) if (!v.sprite) v.sprite = munecoLimpio({ ...def.doll, ...(v.doll || {}) });
}

export default REPARTO;
