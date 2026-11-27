// SALA `pecera` (la Redacción) — ARTE Y GEOMETRÍA. Paquete P2 del rediseño (docs/GUIA_REDISENO.md §3, §6, §10-§12).
// 1270×144, planta 1, FL = 94. Zonas de izquierda a derecha (content/lib/edificio.js PECERA_ZONAS), cada una con las
// cuatro capas: suelo propio con canto de goma, pared con filete de su color, pilastra en el cambio y rótulo colgado.
//   NÚCLEO 0-96 ............ kit.nucleo: escalera que SUBE a P2 (arriba), que BAJA a P0 (abajo) y ascensor «1»
//   VESTÍBULO DE PLANTA .... 96-344 (el reparto, orden del director «sin aire»): el tótem-directorio (100-148) y dos
//                            huecos con pared lisa a los lados y UNA placa cada uno a la misma altura (y 16):
//                            DESPACHOS (168-224): frente de CRISTAL por el que se ven el sofá blanco, la pared de pósits
//                            y, al fondo, la puerta de la Sala de Reuniones; VENDING (260-316): ARCO ABIERTO por el que
//                            se ven el azulejo, el resplandor de la máquina de vending y la silueta de Gertrudis.
//                            En el suelo, una franja guía y un felpudo de color que lleva a cada hueco.
//   PAPEL (bisagra) ........ 344-580: la Secretaría de Redacción en su propio hueco (ventanuco 370-406, cajonera, timbre,
//                            placa «SECRETARÍA», el cartel a la derecha, sitio para Bruno al lado) y la PUERTA DOBLE a la
//                            Redacción de papel (490-550) con el umbral de latón y aire a los dos lados
//   WEB .................... 580-720 · ECONOMÍA 720-796 · INFOGRAFÍA 796-890 · (cinta en 890)
//   DESARROLLO ............. 890-1150: kanban EXENTO, calendario, semáforo, pantalla de Anselmo, el coro de espaldas, la
//                            taza «NO» y, en los 60 px de la derecha, un rincón DECORADO (sin hotspots): el póster
//                            «FUNCIONA EN MI MÁQUINA», la balda del patito de goma y la pizarrita «DÍAS SIN CAÍDAS: 0»
//   DISEÑO Y PRODUCTO ...... 1150-1270: ventanal (Rubén, Acto III; amanecer en el epílogo), bandeja ENTREGAS, Valentín
// De Web a Desarrollo, el dibujo y los objetos están escritos en las coordenadas de la sala de 800 px y se pintan con
// un desplazamiento de PECERA_DESPLAZ = 410 px (`D`; el dibujo, con `corrido` en lib-pecera-limpia.js); Diseño y Producto, PECERA_DESPLAZ_DISENO = 470 (`D2`).
// El layout suma lo mismo (`mover`).
// Tres planos: fondo (pared), plano medio (kanban exento, silla de Ramírez: `layer: 'sorted'` + walkbox con muescas) y
// primer plano (`foreground`: ficus del vestíbulo de planta y canto de una mesa de Desarrollo, por debajo de los torsos).
// Estados (se dibujan por el ESTADO del objeto o por el flag que la lógica pone ANTES de la línea que lo comenta):
// pantalla_metricas / enchufe_pantalla (cms_vivo), ordenador_bruno + silla_ramirez (silla_libre), chaqueta (when),
// kanban (posit_descopeado), frontera_carrocero (acto_2_iniciado / acto_3_iniciado / infografia_integrada),
// semaforo_ruido (estado rojo/ambar/verde), bandeja_diseno (pecera_bandeja_abierta), pantalla_anselmo
// (ruben_encontrado / infografia_integrada), ventana (estado `amanecer`, que pone el epílogo).
import { nucleoGeom, PECERA_PUERTAS, PECERA_DESPLAZ, PECERA_DESPLAZ_DISENO, PECERA_DIRECTORIO, ANCHO } from '../../lib/edificio.js';
import { SECRETARIA_RECTS, HATCH, CARTEL_LADO } from './lib-secretaria.js';
import { peceraLimpia } from './lib-pecera-limpia.js';

const W = ANCHO.pecera;              // 1270
const D = PECERA_DESPLAZ;            // 410: lo que se corren las zonas de Web a Desarrollo (arte en coordenadas de 800 px)
const D2 = PECERA_DESPLAZ_DISENO;    // 470: Diseño y Producto (Desarrollo creció 60 px)
const SDX = 370 - HATCH.x;           // la Secretaría, dibujada en coordenadas del antiguo Office: ventanuco en x 370
const FL = 94;                       // línea pared/suelo (obligatoria en las salas con núcleo, §3)
const DT = 80;                       // tapa de las mesas pegadas a la pared
const VPX = W >> 1, VPY = -150;         // fuga del suelo: juntas y cantos suaves que se abren desde el centro de la sala
const N = nucleoGeom('pecera', FL);

const deSuelo = (xb, y) => VPX + (xb - VPX) * (y - VPY) / (FL - VPY);

const HUECO_Y = 40;                  // dintel común de los huecos (Despachos, Vending, puerta doble)

/** [N6] el termostato, junto al arco del Vending: caja beige con su pantallita (15°) y el pósit «AHORRO». */
export const TERMOSTATO = { x: 324, y: 50, w: 12, h: 16 };
/** [N2] los dos roscones con «Mirar»: el de la guardia (en la mesa de la guardia, bajo el monitor de Yoli) y el de
 *  Infografía (en la repisa de la mesa de dibujo de Leoncio). Coordenadas de 800 px (los corre `mover`). */
export const ROSCON_GUARDIA = { x: 284, y: 77 }, ROSCON_INFO = { x: 391, y: 76 };

/** [N3] el árbol de Navidad de plástico, junto a la pantalla de métricas (coordenadas de 800 px: en el rincón de la
 *  pilastra, a la izquierda de la cinta «NO DESENCHUFAR»). Sus luces van al mismo ladrón que la pantalla: encendidas y
 *  «van y vienen» con el CMS colgado; se apagan con la pantalla ('negra': el parpadeo y los apagones) y para siempre con
 *  la R-3 (`cms_vivo`). Estado de escena 'parpadea': un parpadeo largo (la escena de la pista, pecera.escenas.js). */
export const ARBOL = { x: 158, base: 97 };

/** [N11] el cuadrante de guardias de fiestas, en un corcho estrecho sobre la pantalla de métricas (coordenadas de
 *  800 px). Tres estados por flags: Bruno ×4 (Acto I); cuatro pósits «T3000» encima (desde el Acto II, los pega Íñigo);
 *  Bruno ×4 otra vez con la salida en valor (`ruben_libre`), y «BRAIS» a rotulador en Reyes (`pecera_reyes_brais`). */
export const CUADRANTE = { x: 178, y: 14, w: 48, h: 15 };

/** Herminia (ENMIENDA E1.8 + E2 §2.2): el portátil de Leoncio, de cara, con la pegatina «INFOGRAFÍA» en la tapa, la de
 *  «IA» en la esquina de la pantalla (menos en `paquete`) y barras que crecen. `limpio` (antes de la 7.2): sin cinta.
 *  Cuatro estados (el de la escena, `view.state`, o el que dan los flags): `cinta_1` una tira de carrocero en
 *  diagonal · `cinta_2` dos tiras en aspa · `paquete` envuelto entero, con un hueco de 4×3 por el que se ve la pantalla ·
 *  `anexionada` sin cinta y con la pegatina «DESARROLLO» (6×2) encima de la de «INFOGRAFÍA». */
function estadoHerminia(view) {
  if (view.state) return view.state;
  if (!view.flag('inigo_presentado')) return 'limpio';          // E2 §2.3.1: la primera tira se pone en la escena 7.2
  if (view.flag('infografia_integrada')) return 'anexionada';
  if (view.flag('dos_ias_vista')) return 'paquete';
  if (view.flag('herminia_midio')) return 'cinta_2';
  return 'cinta_1';
}

// ================================================================== GEOMETRÍA
/** [x, y, w, h] + dx */
function mueveR(r, dx) { return [r[0] + dx, r[1], r[2], r[3]]; }
/** Corre `dx` px (D por defecto) un grupo de entradas de layout (el dibujo, corrido, lo pone lib-pecera-limpia.js). */
function mover(L, dx = D) {
  const out = {};
  for (const [k, v] of Object.entries(L)) {
    const o = { ...v };
    if (o.rect) o.rect = mueveR(o.rect, dx);
    if (o.poly) o.poly = o.poly.map(([x, y]) => [x + dx, y]);
    if (o.walkTo) o.walkTo = [o.walkTo[0] + dx, o.walkTo[1]];
    if (o.at) o.at = [o.at[0] + dx, ...o.at.slice(1)];
    if (o.positions) o.positions = Object.fromEntries(Object.entries(o.positions).map(([pk, pv]) => [pk, pv && pv.at ? { ...pv, at: [pv.at[0] + dx, ...pv.at.slice(1)] } : pv]));
    out[k] = o;
  }
  return out;
}
const PD = PECERA_PUERTAS;
const puertaR = ([x, w], y = HUECO_Y) => [x - 3, y - 3, w + 6, FL - y + 3];
const layout = {
  // NÚCLEO (kit; geometría de content/lib/edificio.js nucleoGeom)
  pecera_a_ecosistema: { rect: N.escaleras.sube.rect, walkTo: N.escaleras.sube.walkTo, face: N.escaleras.sube.face },
  pecera_a_vestibulo: { rect: N.escaleras.baja.rect, walkTo: N.escaleras.baja.walkTo, face: N.escaleras.baja.face },
  ascensor_pecera: { rect: N.ascensor.rect, walkTo: N.ascensor.walkTo, face: 'up' },
  // VESTÍBULO DE PLANTA: tótem, Despachos (cristal) y Vending (arco abierto), cada uno en su hueco
  directorio_planta: { rect: [PECERA_DIRECTORIO.x, 30, PECERA_DIRECTORIO.w, FL - 30], walkTo: [124, 110], face: 'up' },
  pecera_a_pajarera: { rect: puertaR(PD.pecera_a_pajarera), walkTo: [PD.pecera_a_pajarera[0] + 28, 108], face: 'up' },
  pecera_a_office: { rect: puertaR(PD.pecera_a_office), walkTo: [PD.pecera_a_office[0] + 28, 108], face: 'up' },
  // ZONA DE PAPEL: la Secretaría de Redacción (Custodia, orden 3), en su hueco, y la puerta doble a la Redacción de papel
  pecera_a_catacumba: { rect: puertaR(PD.pecera_a_catacumba), walkTo: [PD.pecera_a_catacumba[0] + 30, 108], face: 'up' },
  cartel_material: { rect: [CARTEL_LADO[0] + SDX, CARTEL_LADO[1], 46, 22], walkTo: [CARTEL_LADO[0] + SDX + 23, 108], face: 'up' },
  custodia_precinto: { rect: mueveR(SECRETARIA_RECTS.custodia_precinto, SDX), walkTo: [HATCH.x + SDX + 6, 108], face: 'up', priority: 1 },
  // [N6] el termostato, en el muro entre el arco del Vending y la Secretaría
  termostato: { rect: [TERMOSTATO.x - 1, TERMOSTATO.y - 1, TERMOSTATO.w + 1, TERMOSTATO.h + 1], walkTo: [312, 108], face: 'right' },
  timbre_secretaria: { rect: mueveR(SECRETARIA_RECTS.timbre_secretaria, SDX), walkTo: [HATCH.x + SDX + 23, 108], face: 'up', priority: 2 },
  // DE WEB A DESARROLLO: coordenadas de la sala de 800 px; `mover` les suma D (rects, walkTo, at, poly y el dibujo)
  ...mover({
  // WEB
    pantalla_metricas: { rect: [176, 29, 100, 42], walkTo: [226, 112], face: 'up' },
    // [N11] el cuadrante de guardias, en un corcho estrecho sobre la pantalla
    cuadrante_guardias: { rect: [178, 14, 48, 15], walkTo: [202, 110], face: 'up', priority: 1 },
    // [N3] el árbol, en el rincón de la pilastra, enchufado al ladrón de la pantalla
    arbol_navidad: { rect: [148, 60, 20, 38], walkTo: [160, 110], face: 'up', priority: 1 },
    enchufe_pantalla: { rect: [174, 72, 46, 22], walkTo: [196, 110], face: 'up', priority: 1 },
    sillas_con_chaqueta: { rect: [218, 64, 36, 40], walkTo: [236, 112], face: 'up' },
    // [N2] el roscón de la guardia, en la mesa, bajo el monitor de Yoli (a la izquierda de donde ella está)
    roscon_guardia: { rect: [ROSCON_GUARDIA.x - 1, ROSCON_GUARDIA.y - 3, 13, 10], walkTo: [268, 122], face: 'right', priority: 2 },
    figurantes_web: { rect: [254, 60, 30, 44], walkTo: [268, 112], face: 'up' },
    monitor_yoli: { rect: [284, 62, 22, 13], walkTo: [282, 122], face: 'up', priority: 2 },
    // ENMIENDA E4 S3: la hoja impresa «TOP» (la pinta el fondo, rect(g, 286, 47, 18, 16)); se solapa 2 px con el monitor
    lista_mas_leidas: { rect: [285, 46, 20, 18], walkTo: [292, 122], face: 'up', priority: 2 },
    // ECONOMÍA
    ordenador_bruno: { rect: [312, 44, 36, 48], walkTo: [342, 120], face: 'up' },   // (arte limpio: Bruno, más alto, a la derecha del centro de la pantalla —con Mirar, su caja ganaba al ordenador— y lejos de Yoli)
    silla_ramirez: { rect: [322, 98, 60, 16], walkTo: [350, 122], face: 'up', layer: 'sorted', zy: 112 },
    chaqueta_ramirez_hotspot: { rect: [355, 84, 20, 16], walkTo: [362, 122], face: 'up', priority: 2, layer: 'sorted', zy: 113 },
    taza_abandonada: { rect: [368, 64, 14, 14], walkTo: [378, 120], face: 'up', priority: 1 },
    // INFOGRAFÍA
    // ([N2] tanda 3: la caja empieza en 405; el roscón de Infografía ocupa la repisa de la izquierda)
    mesa_dibujo: { rect: [405, 60, 29, 36], walkTo: [418, 118], face: 'up' },
    // [N2] el roscón de Infografía, en la repisa de la mesa de dibujo (Leoncio queda a la derecha)
    roscon_infografia: { rect: [ROSCON_INFO.x - 1, ROSCON_INFO.y - 3, 14, 10], walkTo: [380, 120], face: 'right', priority: 2 },
    herminia_portatil: { rect: [440, 52, 42, 32], walkTo: [460, 120], face: 'up' },
    cartel_frontera: { rect: [456, 34, 34, 19], walkTo: [470, 116], face: 'up' },
    // la cinta, en el suelo (debajo de los actores)
    frontera_carrocero: { poly: [[456, 95], [488, 95], [508, 143], [466, 143]], walkTo: [482, 126], face: 'down', layer: 'back' },
    // DESARROLLO
    kanban: { rect: [488, 30, 84, 78], walkTo: [530, 124], face: 'up', layer: 'sorted', zy: 106, prop: true },
    posit_1998: { rect: [572, 47, 20, 15], walkTo: [580, 124], face: 'up', priority: 1 },
    calendario_ferreteria: { rect: [596, 32, 34, 26], walkTo: [612, 112], face: 'up' },
    semaforo_ruido: { rect: [632, 22, 12, 34], walkTo: [638, 112], face: 'up' },
    pantalla_anselmo: { rect: [644, 27, 36, 25], walkTo: [658, 112], face: 'up' },
    taza_no: { rect: [604, 68, 13, 14], walkTo: [610, 120], face: 'up', priority: 1 },
    coro_desarrollo: { rect: [618, 58, 52, 38], walkTo: [644, 116], face: 'up' },
    // PNJ (docs/GUIA_REDISENO.md §10): Bruno siempre a un lado, a ≥ 24 px
    yoli_tendencias: { at: [309, 116, 'down'], walkTo: [274, 126], face: 'right' },   // (Navidad t4: de 284 a 274, para no tapar el roscón de la guardia)
    leoncio_quesitos: { at: [434, 114, 'down'], walkTo: [410, 141], face: 'right' },   // (Navidad t4: más abajo, de y 126 a 138, para no tapar el roscón de Infografía; a 24 px, de lado; arte limpio: 141, Bruno es más alto)
    // E2 §2.6.5: donde estaba Nemesio, su mesa vacía (sin sprite): «GUARDIA: ANSELMO»
    mesa_guardia: { rect: [592, 84, 26, 30], walkTo: [628, 124], face: 'up' },
    anselmo_monolito: { at: [672, 118, 'left'], walkTo: [696, 128], face: 'left' },
    // solo en la escena 7.2 (pecera.escenas.js): presenta bajo la pantalla de métricas, entre Bruno y Yoli
    inigo_sinergia: { at: [246, 122, 'down'] },
  }),
  // DISEÑO Y PRODUCTO: coordenadas de 800 px + D2
  ...mover({
    bandeja_diseno: { rect: [684, 56, 34, 42], walkTo: [700, 112], face: 'up' },
    ventana: { rect: [759, 27, 40, 46], walkTo: [778, 116], face: 'up',
      },
    // (el puesto de Valentín ya no es hotspot, §5.14: se pinta en `animate`)
    // Valentín, de pie y a cuerpo entero, junto a su mesa mirando su monitor; Rubén (Acto III), en el ventanal
    valentin_reticula: { at: [770, 112, 'left'], walkTo: [746, 126], face: 'right' },
    ruben: { at: [788, 114, 'up'], walkTo: [764, 126], face: 'right' },
  }, D2),
};

const ART = {
  room: 'pecera',
  width: W,
  rediseno: true,
  scale: { yFar: 100, far: 0.9, yNear: 142, near: 1.04 },
  // suelo con muescas: el kanban exento (pies en 106) y la silla de Ramírez (pies en 112) quedan en el plano medio; la
  // muesca de la silla se mueve con ella (silla_libre)
  walkboxes: [
    { id: 'suelo', poly: [[4, 100], [320 + D, 100], [320 + D, 115], [378 + D, 115], [378 + D, 100], [486 + D, 100], [486 + D, 108], [594 + D, 108], [594 + D, 100], [W - 4, 100], [W - 2, 142], [2, 142]] },
    { id: 'hueco_mesa_bruno', poly: [[319 + D, 100], [351 + D, 100], [351 + D, 116], [319 + D, 116]], when: '!silla_libre' },
    { id: 'hueco_silla_ramirez', poly: [[349 + D, 100], [379 + D, 100], [379 + D, 116], [349 + D, 116]], when: 'silla_libre' },
  ],
  // entradas: se llaman como la sala de la que se viene (§9); Bruno aparece delante de su hueco, mirando a la sala
  entries: {
    vestibulo: N.escaleras.baja.entrada, ecosistema: N.escaleras.sube.entrada, ascensor: N.ascensor.entrada,
    pajarera: [PD.pecera_a_pajarera[0] + 28, 110, 'down'], office: [PD.pecera_a_office[0] + 28, 110, 'down'],
    catacumba: [PD.pecera_a_catacumba[0] + 30, 110, 'down'],
  },
  layout,
};

export default peceraLimpia(ART, { W, D, D2, SDX, FL, DT, deSuelo, estadoHerminia, ROSCON_GUARDIA, ROSCON_INFO, TERMOSTATO });
