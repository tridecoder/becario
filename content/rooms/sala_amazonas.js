// SALA `sala_amazonas` — LÓGICA. Dueño: P4 (plan de comedia §11). Plan: §4.4 (la reunión y la estampida), §5.9 (Gervasio
// y Maripaz en la Sala, Acto II), §7.4-7.7 (duelo D1 de Maripaz; derrota con Siestatón), §4.7 (la tele `entrada_1` del
// clímax) y el clímax 7.4 (en ../escenas/climax.js).
// ENMIENDA E2 §4.2-4.3: Maripaz ve cada píxel como hueco publicitario. El pop-up de la X menguante antes de cada menú
// (`maripaz_popup_n`: 3 px, 1 px, sin X + «Podrá cerrar en 3»), la página 7 según Comercial (plano detalle), el anuncio
// de la estampida, el árbol `maripaz_sala`, sus verbos y D1 entero; al ganar, el adhesivo «SU ANUNCIO AQUÍ» en la
// mochila de Bruno (`bruno_con_banner`, lo pinta el sprite; lo quita Aurora, P3). §6 L22-L25, L33; §8 (sus fechas).
// El arte y la geometría están en ./art/sala_amazonas.art.js. Estados del objeto `proyector`: 'diapo_247' / 'diapo_248'.
// Cruces (§11.1): pone `reunion_terminada` (lo leen P3 —el fugitivo de Mercados en el Vending— y P0) y, con D1,
// `duelo_maripaz_ganado` y `casilla_hueco` (Maripaz vuelve a Marketing y Comercial: ./ecosistema.js).
// [PA] ENMIENDA E5 §2.1 · «Pregunta del público»: Mirar el orden del día (`sala_amazonas_orden_visto`) → Gervasio «Los
// becarios no tienen turno… y los conectados» (`sala_becario_sin_turno`, G) → Gertrudis lo reenvía (office.js,
// `gertrudis_pregunta`, G) → Usar la tele (`teleSegunTurno`, escena `sala_tele_gertrudis`) → estampida con ATASCO
// (`sala_amazonas_atasco`; [P11] el atasco es ya una escena automática, `resolverAtasco`: el anuncio de Maripaz).
// [PA] ENMIENDA E6 §2.2 · el atasco se anuncia (plano de la puerta, «¿Necesitan ayuda?», Mirar = N2, anuncio a los 20 s);
// §2.3 · Hablar con la tele con «sin turno»: árbol `tele_sala` (opciones del Vending) → `teleGertrudis({ sintonizada })`;
// la vía del Vending sigue entera. §4.1 (E179-E209, X7, X14) y §4.3 (constantes, bajas de claves duplicadas).
// §2.6 · la señal tras el clímax (`update`: crujido con `tamb3` y megafonía de Celestino a 10/25/45 s de tiempo quieto).
// §5.2 Mercados con nombre (Fermín, Rogelio, Jacinto) · §5.4 el Lector Medio asiente sin globo · textos §4 (C46, C61-C63,
// C98, M15, M24, M29-M32, M34, X04-X08, X10, D02-D05).
import { buildRoom } from '../lib/room.js';
import art, { popupComercial, paginaComercial, paginaPopup, POPUP_MS, tabletaEnAlto, tabletaAlLado, MARIPAZ_AT } from './art/sala_amazonas.art.js';
import { sobres } from '../../engine/duel.js';
import { SFX as SFX_MOVIL } from '../../engine/phone.js';
import { gong, SFX, rota, YA_SOLTADA } from '../escenas/planta_noble.js';
import { duelInigo, climaxActivo, climaxEntrada, climaxReintento, climaxEmpujon } from '../escenas/climax.js';
import { tambaleo } from '../actors.js';
import { MEGAFONIA_TAMBALEO, MEGAFONIA_TAMBALEO_S } from '../lib/celestino.js';
import ITEMS from '../items.js';

const GERV = 'gervasio_acta', INIGO = 'inigo_sinergia', LECTOR = 'lector_medio', MARIPAZ = 'maripaz_remitido';
const MERC = ['mercados_1', 'mercados_2', 'mercados_3'];
const PUERTA = [24, 112];
const sayG = (api, t) => api.sayAs(GERV, t);
const sayI = (api, t) => api.sayAs(INIGO, t);
const sayM = (api, t) => api.sayAs(MARIPAZ, t);
const sayMe = (api, n, t) => api.sayAs(MERC[n - 1], t);
const aqui = (api, id) => { const p = api.actorPos(id); return !!(p && p.room === 'sala_amazonas' && api.isVisible(id)); };
// [PA] E6 §4.3: una constante por cadena que se oye en dos ramas del mismo objeto
const MARIPAZ_PAGINA7 = '¡Uy! Si me mueves a mí, se mueve la página 7.';
const BOCA_ABAJO = 'Boca abajo en el suelo, delante de la mesa.';
const POR_ESCRITO = 'Eso, por escrito. Si no está en el hilo, no escala.';

// la tele de videollamadas, Actos I-II (rota con `tele_n`; tras la 5 vuelve a la 1)
const TELE = [
  ['Sale la cámara del vestíbulo. Celestino le narra el Ibex al ficus.'],
  ['«ENTRADA 2»: el tiempo de ayer. En diferido.'],
  ['«ENTRADA 3»: una videollamada de 2019. Ramírez, congelado a medio cruasán.'],
  ['«BUSCANDO SEÑAL». La busca con más ganas que yo.'],
  ['«ENTRADA 5»: «PLAN CERO PAPEL · DIAPOSITIVAS: 400 · DATOS: 0».'],
];
async function usarTele(api) {
  if (api.flag('acto_3_iniciado')) { await api.say('No se enciende. El mando lo tiene alguien de Mercados, en el Vending.'); return; }
  const n = api.inc('tele_n'); await api.say(TELE[(n - 1) % TELE.length]);
}

// ---- [PA] E5 §2.1.5 · la tele según el turno: una sola puerta para Usar / Hablar / Cerrar la tele y Usar la caja de cables
// su voz sale de la tele, pero el globo va a su izquierda (sobre la pantalla del orden del día) para no tapar su LCD
const GERTRUDIS_TV = { color: '#39FF14', at: [186, 62], width: 104 };
const CONVOCADA = 'CONVOCADA. TODA LA EMPRESA EN COPIA. EMPIEZA EN CINCO MINUTITOS.';
const TELE_E00 = 'E-00: DE NADA. ESO TAMBIÉN SE DICE.';
/** [PA] E6 §2.3 · Hablar con la tele. Con «sin turno» (y sin la pregunta hecha en el Vending), la tele la sintoniza si se
 *  la llama como a ella: con educación (árbol `tele_sala`, opciones del Vending, literal). La vía del Vending sigue entera:
 *  con `gertrudis_pregunta`, la escena sale directamente (va antes que el árbol). */
// E7 F2: la ventana «sin turno» (sin la pregunta del Vending y con la reunión abierta)
const sinTurno = (api) => !!api.flag('sala_becario_sin_turno') && !api.flag('gertrudis_pregunta') && !api.flag('reunion_terminada');
/** E7 F2: la tele busca señal sola; la pista «wifi y rencor» pasa a Mirar y a Cerrar (literal de hoy). */
async function teleBuscando(api) {
  api.setState('tele_amazonas', 'buscando');
  api.sfx('click');
  await api.wait(1000);
  await api.say('«BUSCANDO SEÑAL». Alguien con wifi y rencor la encontraría enseguida.');
  api.setState('tele_amazonas', 'normal');
}
async function hablarTele(api, { usar = false } = {}) {
  if (api.flag('sala_amazonas_atasco')) { await api.sayFrom('tele_amazonas', CONVOCADA, GERTRUDIS_TV); return; }
  if (api.flag('gertrudis_pregunta') && !api.flag('reunion_terminada')) { await api.scene('sala_tele_gertrudis'); return; }
  if (api.flag('sala_becario_sin_turno') && !api.flag('reunion_terminada')) {
    if (usar) { api.setState('tele_amazonas', 'buscando'); api.sfx('click'); }   // E7 F2: Usar la enciende (nieve) y abre el árbol
    await api.dialog('tele_sala');
    if (api.flag('gertrudis_pregunta')) await api.scene('sala_tele_gertrudis', { sintonizada: true });
    else api.setState('tele_amazonas', 'normal');
    return;
  }
  await api.say(['«¿Me veis la pantalla?». La tele no contesta.', 'Es la experiencia completa.']);
  if (!api.flag('reunion_terminada') && aqui(api, 'mercados_2')) await sayMe(api, 2, 'Se te ha congelado.');
}
async function teleSegunTurno(api, deHoy, { usar = false } = {}) {
  // con el atasco abierto, la tele sigue con Gertrudis: lo repite (0 líneas nuevas; no es una vía, §12.1)
  if (api.flag('sala_amazonas_atasco')) { await api.sayFrom('tele_amazonas', CONVOCADA, GERTRUDIS_TV); return; }
  if (api.flag('gertrudis_pregunta') && !api.flag('reunion_terminada')) { await api.scene('sala_tele_gertrudis'); return; }
  if (sinTurno(api)) { if (usar) await hablarTele(api, { usar: true }); else await teleBuscando(api); return; }   // E7 F2
  await deHoy(api);
}

const CARTELES = [
  '«NO DEJÉIS TAZAS. – Gervasio».',
  '«LAS TAZAS SON DE GERVASIO. – Mercados».',
  '«ESTA SALA NO ES EL VENDING». Firmado por la cafetera.',
  '«ESTE CARTEL ESTÁ RESERVADO. – Íñigo».',
  '«¿QUIÉN HA CAMBIADO LOS CARTELES? – Todos».',
];

// §3.0: en el Acto III, ganado el duelo ya no se sale; antes, siempre (sin callejones, §0)
async function salir(api) {
  if (climaxActivo(api) && !api.flag('lector_derribado')) {
    if (api.flag('duelo_inigo_ganado')) { await api.say('Todavía no. A Íñigo le queda un dato. Asiente junto a la pantalla.'); return; }
    // sin callejones: mientras no gane, siempre puede salir a por la réplica o el objeto que le falte
    await api.say('Vuelvo enseguida. La 247 no se va a mover.');
  }
  if (api.flag('sala_amazonas_maripaz_amortiza')) api.setFlag('sala_amazonas_maripaz_amortiza', false);   // ya en Comercial
  api.sfx('door');
  await api.goto('pajarera', 'sala_amazonas');
}

// los tres de Mercados (Actos I-II, hasta la estampida): sentados tras la mesa. E5 §5.2: Fermín Plazofijo (que nada se
// mueva), Rogelio Diferido (siempre con retraso), Jacinto Dividendo (cobrar dos veces).
const MERCADOS_MIRAR = [
  'Fermín Plazofijo, de Mercados. Cuando empezó la reunión, era lampiño.',
  'Rogelio Diferido, de Mercados. Sigue una videollamada que ya ha acabado.',
  'Jacinto Dividendo, de Mercados. Gafas de cerca y dos dietas por reunión.',
];
const MERCADOS_HABLAR = [
  'Chsss. Punto tres. Mientras no se mueva nada, yo estoy bien.',
  '¿Sigue siendo marzo?',
  'Propongo otra reunión para ver el punto tres. Yo cobro dieta por cada una.',
];
// X10: cada uno murmura lo suyo (Fermín pide procedimiento, Rogelio sigue en la videollamada, Jacinto convoca)
const MERCADOS_MURMURA = [['Que alguien pida sala para salir de la sala.'], ['¿Me veis la pantalla? ...¿Hola? ¿Me veis?'],
  ['Entramos cinco minutitos. En marzo.']];
// el atasco de la puerta (estampida): sus tres líneas de hoy, que durante el atasco también son sus murmullos (§2.1.7)
const MERCADOS_ATASCO = ['¡Usted primero!', '¡No, usted, que es de Bolsa!', '¡Yo soy de Bolsa y de Mercados! ¡Tengo doble prioridad!'];
const mercadosActor = (id, i) => ({
  id, when: ['!reunion_terminada', '!acto_3_iniciado', '!sala_amazonas_estampida'],
  // con el atasco abierto están en la puerta: Bruno se les acerca por la franja de la izquierda (art `positions.atasco`)
  pos: (v) => (v.flag('sala_amazonas_atasco') ? 'atasco' : 'mesa'),
  murmurs: (v) => (v.flag('sala_amazonas_atasco') ? [MERCADOS_ATASCO[i]] : MERCADOS_MURMURA[i]),
  handlers: {
    // [PA] E6 §2.2.3 (N2): con el atasco, Mirar a cualquiera de los tres describe el atasco (una línea para los tres)
    mirar: async (api) => { await api.say(MERCADOS_MIRAR[i]); },
    hablar: async (api) => {
      // [bloqueos] con «sin turno», Rogelio (el conectado) señala la tele
      if (i === 1 && sinTurno(api)) { await sayMe(api, 2, 'Yo pregunto por la tele. Cuando hay señal.'); return; }
      await sayMe(api, i + 1, MERCADOS_HABLAR[i]);
    },
    empujar: 'No reaccionan. Están en modo «a la espera de resultados».',
    coger: 'No se cogen. Cotizan.',
    'dar:cafe': 'Lo miran como a un dato nuevo. No se atreven: no está en el orden del día.',
    'dar:*': 'Lo miran. No lo cogen. Hasta que no se vote, no es suyo.',
  },
});

// ---- D1 (plan §7.4-7.7; E2 §4.3): Maripaz, en la Sala. Mazo R08, R04, R11, R14; remate con la ficha de la página 7.
// La entrada (`intro`) va vacía: el duelo se abre siempre desde el árbol `maripaz_sala`, que ya dice su línea (E2 §7.4,
// paso 26); la de «Te lo pongo por escrito. Con banner.» la dice el árbol en las revanchas.
// crítica 3 · N8: quién ha sellado de verdad la ficha. La da Aurora con su sello; si antes de D1 Bruno ha ganado a
// Teodoro (D2) y él la ha sellado (casilla_firma), el sello que se ve es el de Teodoro.
const selloTeodoro = (api) => !!api.flag('casilla_firma');
const fichaSellada = (api) => `Ficha de la página 7. Sellada por ${selloTeodoro(api) ? 'Teodoro' : 'Aurora'}. Impar.`;
const INTRO_REVANCHA = '¿Llamar yo a Siestatón un viernes? Te lo pongo por escrito.';
// Rediseño del duelo (decisión 5): durante el hilo, Maripaz se ve ENTERA, de pie delante de la mesa y de frente a Bruno
// (que le habla desde [94, 124]), con la tableta en alto. Rodea la mesa por el pasillo del fondo; al perder o retirarse,
// vuelve a su silla del planillo.
const SITIO_D1 = [140, 130];
async function maripazAlFrente(api) {
  const p = api.actorPos(MARIPAZ);
  api.pose(MARIPAZ, 'de_pie');
  if (!(p && p.room === 'sala_amazonas' && Math.abs(p.x - SITIO_D1[0]) <= 2 && Math.abs(p.y - SITIO_D1[1]) <= 2)) {
    api.setWalkbox('fondo', true);
    try { await api.walkActor(MARIPAZ, SITIO_D1[0], SITIO_D1[1]); } finally { api.setWalkbox('fondo', false); }
  }
  api.faceActor(MARIPAZ, api.player);
  api.faceActor(api.player, MARIPAZ);
}
async function maripazASuSitio(api) {
  if (!aqui(api, MARIPAZ)) return;
  api.setWalkbox('fondo', true);
  try { await api.walkActor(MARIPAZ, MARIPAZ_AT[0], MARIPAZ_AT[1]); } finally { api.setWalkbox('fondo', false); }
  api.placeActor(MARIPAZ, 'sala_amazonas', MARIPAZ_AT[0], MARIPAZ_AT[1], 'down');
  api.pose(MARIPAZ, null);
}
// el planteamiento (solo la primera vez, antes del primer D1): se lo pone por escrito, con copia a todos, a un metro
async function planteamientoD1(api) {
  api.sinGuardar(true);                               // (nada de partidas guardadas con Maripaz a medio camino)
  try {
    await maripazAlFrente(api);
    api.sostener(MARIPAZ, tabletaAlLado);
    await sayM(api, 'Eso, por escrito. Con copia a todos.');
    api.sfx('click'); await api.wait(170); api.sfx('click'); await api.wait(170);
    api.sfx(SFX_MOVIL.ding); api.sfx(SFX_MOVIL.buzz);   // ¡ding! en el bolsillo de Bruno; un sobre junto a cada presente
    sobres(api.game, { ms: 1800, excluir: [MARIPAZ] });
    await api.wait(450);
    api.sostener(api.player, 'movil');
    await api.anim(api.player, 'reach', 300);
    await api.say('Estamos a un metro.');
    await sayM(api, 'Por eso. Lo que no está en copia no ha pasado.');
  } finally { api.sinGuardar(false); }
}
export const duelMaripaz = {
  actor: MARIPAZ,
  from: 'Maripaz Remitido',
  subject: 'Llamar a Siestatón para pasarlos a la web (contiene publicidad)',
  assigned: 'B. Pollejo',
  // rediseño del duelo: lo que está en juego, como pregunta, y el sello del final (el «Pollejo» mal escrito, como siempre)
  pregunta: '¿Quién llama a Siestatón?',
  veredicto: { verbo: 'LLAMA', gana: 'MARIPAZ', pierde: 'B. POLLEJO' },
  sostener: tabletaAlLado,
  puesta: maripazAlFrente,
  recoger: maripazASuSitio,
  deck: ['R08', 'R04', 'R11', 'R14'],
  attackText: {
    R08: 'Te escribo desde el cariño más absoluto. Con un banner en la firma.',
    R04: 'Hazlo tú, que te va a dar mucha visibilidad. Te pongo junto al banner.',   // [P9]
    R11: '¿Has podido ver mi correo? El vídeo dura veinte segundos. No se salta.',   // [P9]
    R14: 'Si quieres lo vemos en una reunión rápida. Con pop-up de bienvenida.',
  },
  intro: [],
  hurt: ['Uy, eso tiene tarifa.', 'Bien dicho. Eso, al lado de un anuncio de tiritas.'],
  taunt: ['Eso no lo patrocina nadie.', 'Muy bonito. Pero sin anuncio no es contenido.'],
  finishers: [
    // [simplificación] Maripaz ya no aprueba la página: solo no quiere un blanco que no puede cobrar
    { atScore: 3, text: '¿Y si suelto la página y se queda en blanco? Un blanco no lo cobro.', object: 'ficha_pagina_7',
      wrongObject: { '*': 'Eso no lleva sello. Sin sello, para mí es un hueco. Y los huecos los vendo.' },
      script: async (api) => { await api.say(fichaSellada(api)); } },
  ],
  cc1: 'Colchones Siestatón',
  defeatLine: 'RESPUESTA AUTOMÁTICA DE COMERCIAL: «Cierre este anuncio para leer la respuesta».',
  defeatLines: ['Llamas tú.', 'Asignado a ti, cariño. El teléfono de Siestatón es este. Antes, un anuncio.'],
  defeatScene: 'd1_siestaton',
  defeatHeadline: 'BECARIO LLAMA A UN COLCHÓN UN VIERNES. EL COLCHÓN NO LO COGE',
  onWin: async (api) => {
    // crítica 3 · N8: si ha sellado Teodoro (D2 antes que D1), Maripaz no habla del café de Aurora
    await sayM(api, [selloTeodoro(api) ? '...Teodoro no sella nada que no quepa. Y tú has cabido.' : '...Aurora no sella nada sin café. Has invitado a la correctora.',
      'Vale. Llamo yo. Siestatón, a la web. Allí caben en todas partes.']);
    // se levanta; debajo, el planillo: lo dobla y se lo da a Bruno, que lo mete en la ficha
    api.pose(MARIPAZ, 'de_pie');
    api.hide('planillo_bajo_maripaz');
    api.sfx('pickup');
    await api.anim('bruno', 'reach', 400);
    await sayM(api, 'Hueco libre: veintitrés líneas. Impar, y sin faldón.');
    // E2 §4.2.3: al pasar por detrás de Bruno, le pega en la mochila un adhesivo «SU ANUNCIO AQUÍ» (golpe de mazo)
    api.setWalkbox('fondo', true);
    try {
      api.face('right');                                            // Bruno mira a la mesa: la mochila, hacia la puerta
      const b = api.actorPos('bruno');
      await api.walkActor(MARIPAZ, PUERTA[0] + 30, 112);
      await api.walkActor(MARIPAZ, Math.max(30, Math.round(b.x) - 14), Math.round(b.y));
      api.faceActor(MARIPAZ, 'right');
      await api.anim(MARIPAZ, 'reach', 350);
      api.setFlag('bruno_con_banner', true);
      api.sfx('hit');                                               // [C1] 5: sin globo; lo descubre Yoli
      await api.wait(250);
      api.face('left'); await api.wait(450);                        // Bruno se vuelve a mirar: nada. Se encoge y sigue
      api.face('right'); await api.wait(250);
      // [P11] [P14] el rotulador de objetivos: el del termómetro de Marketing, con un trozo de cordel (desde el Acto II el
      // cordel está vacío). Una partida vieja que ya lo cogió del termómetro no lo recibe dos veces.
      if (!api.has('rotulador_rojo')) {
        await sayM(api, 'Y llévate mi rotulador de objetivos. Lo que pintes, lo cobro como espacio.');
        await api.anim(MARIPAZ, 'reach', 350);
        darRotulador(api);
      }
      if ((api.flag('duel:maripaz:perdido_n') || 0) > 0) await sayM(api, 'Y quitad el ronquido de la espera. Me lo ha chivado el becario.');
      // [simplificación] con la reunión aún en marcha, vuelve a su silla (la sala la tiene pagada; el atasco la necesita
      // aquí); si ya se acabó, sale hacia los Despachos
      if (api.flag('reunion_terminada')) await api.walkActor(MARIPAZ, PUERTA[0], PUERTA[1]);
      else await api.walkActor(MARIPAZ, MARIPAZ_AT[0], MARIPAZ_AT[1]);
    } finally { api.setWalkbox('fondo', false); }
    if (api.flag('reunion_terminada')) { api.sfx('door'); api.placeActor(MARIPAZ, null); }
    else api.placeActor(MARIPAZ, 'sala_amazonas', MARIPAZ_AT[0], MARIPAZ_AT[1], 'down');
    api.pose(MARIPAZ, null);
    api.setFlag('duelo_maripaz_ganado', true);
    api.setFlag('casilla_hueco', true);
    if (!api.flag('bruno_con_banner')) api.setFlag('bruno_con_banner', true);
    if (!api.has('rotulador_rojo')) darRotulador(api);                  // (si se salta la escena)
  },
};
/** [C1] 8: el arranque del D1, sin chiste: Maripaz lo pregunta, mira la tableta y se lo confirma a sí misma. */
async function ochoMeses(api) {
  await sayM(api, '¿Ocho meses sin confirmar?');
  api.sostener(MARIPAZ, tabletaAlLado);                             // mira la tableta
  await api.wait(900);
  await sayM(api, ['...Ocho meses.', 'Los paso a la web, que allí cabe todo. Pero alguien tiene que llamarles.']);
  api.sostener(MARIPAZ, null);
}
/** [P11] El premio del D1: el rotulador de objetivos (se usa con el kanban en el Acto III). */
function darRotulador(api) { api.give('rotulador_rojo'); api.sfx('pickup'); }
// el saludo de la reunión (árbol de Gervasio; [C1] 17: también suena solo al entrar en el Acto II)
const REUNION_PUNTO_TRES = 'Estamos en el punto tres. Desde marzo. Se está... se avanza.';
const REUNION_MARIPAZ = 'Y yo, esperando a Siestatón. Mientras, le vendo el punto tres a Mercados.';
/** [C1] 17: la reunión, oída al entrar (las líneas del saludo de Gervasio en `gervasio_reunion`, sin texto nuevo). */
async function reunionSuena(api) {
  await api.wait(300);
  await sayG(api, REUNION_PUNTO_TRES);
  if (aqui(api, 'mercados_2')) await sayMe(api, 2, '¿Sigue siendo marzo?');
}
/** La línea de Maripaz en la reunión: una vez, al hablarle a Gervasio (al entrar no suena: son dos globos, no tres). */
async function reunionMaripaz(api) {
  if (aqui(api, MARIPAZ) && !api.flag('casilla_hueco') && api.once('sala_amazonas_reunion_maripaz')) await sayM(api, REUNION_MARIPAZ);
}
/** [P14] Antes de la estampida, si el CMS sigue caído, Maripaz anuncia la condición de la web (una vez). */
async function maripazPideWeb(api) {
  if (api.flag('cms_vivo') || !aqui(api, MARIPAZ) || api.flag('maripaz_pide_web')) return;
  await sayM(api, 'Siestatón se va a la web. Si la web publicara.');
  api.setFlag('maripaz_pide_web', true);
}

// ---- E2 §4.2.1 · el pop-up de la X menguante: cada vez que Bruno le habla tras la estampida, antes del menú
async function popupMaripaz(api) {
  const n = api.inc('maripaz_popup_n');
  const base = { titulo: 'PUBLICIDAD', w: 150, h: 60, draw: popupComercial, oscurecer: 0.35 };
  if (n === 1) {
    await api.detalle({ ...base, cerrarX: 3 }, async (api) => {
      await api.say('¿Dónde se cierra esto?');
      await sayM(api, 'En la X, cariño.');
      await api.say('La X mide un píxel.');
      await sayM(api, 'La semana pasada medía dos. Optimizamos.');
    });
  } else if (n === 2) {
    await api.detalle({ ...base, cerrarX: 1 }, async (api) => {
      await api.say('Ahora la X es un punto.');
      await sayM(api, 'Un punto muy bien situado.');
    });
  } else {
    // 3.ª y siguientes: sin X; «Podrá cerrar en 3» (el clic no lo cierra en esos 3 s; Esc y el modo rápido, sí)
    await api.detalle({ ...base, cerrarX: 0, ms: 3700, cuenta: { ms: 3000, texto: 'Podrá cerrar en {n}', fin: 'Cerrar ›' } });
  }
}

/** E2 §4.2.2 · la página 7 según Comercial (plano detalle, opción del árbol). */
async function paginaSegunComercial(api) {
  await sayM(api, 'Mi propuesta para la página 7. Mira.');
  await api.detalle({ titulo: 'PÁGINA 7 · PROPUESTA DE COMERCIAL', w: 200, h: 100, draw: paginaComercial }, async (api) => {
    await sayM(api, '¿Ves esa línea gris?');
    await api.say('¿La noticia?');
    await sayM(api, 'Se ve demasiado. Por eso lleva pop-up.');            // [P10]
  });
  // [P10] segundo plano: abre el planillo por el pliegue y se levanta un colchón de cartulina troquelada sobre la línea gris
  api.sfx('paper');
  await api.detalle({ titulo: 'PÁGINA 7 · PROPUESTA DE COMERCIAL', w: 200, h: 100, draw: paginaPopup, ms: POPUP_MS + 2300 });
}

/** §7.7 · derrota de D1: Bruno llama a Colchones Siestatón (primer plano del móvil); escala con la 2.ª y la 3.ª. */
async function d1Siestaton(api, info = {}) {
  const n = info.perdidos || 1;
  await api.phone.call({ caller: 'siestaton', label: 'Colchones Siestatón', outgoing: true }, async (api) => {
    if (n === 1) {
      await api.phone.say(['Ha llamado a Colchones Siestatón. Si desea dormir, pulse uno.',
        'Si ya duerme, no pulse. Le atenderemos en sueños.', 'Rrrrr... fiuuu... Rrrrr... fiuuu...']);
      await api.say('Me han puesto un ronquido en espera. Cuelgo y vuelvo con Maripaz.');
    } else if (n === 2) {
      await api.phone.say(['Bienvenido otra vez. Su llamada nos importa. Por eso bostezamos.', 'Rrrrr... RRRRR... fiuuu... fiuuu...']);
      await api.say('Ahora roncan dos. Están ampliando plantilla.');
    } else {
      await api.phone.say('Le pasamos con su comercial.');
      gong(api);
      await sayM(api, '¿Sí? ¿Me llamas desde un colchón? Buena elección.');
      await api.say('Maripaz, está usted a tres metros.');
      await sayM(api, 'Por eso. Llamada a tres metros: tarifa de proximidad.');
    }
  });
}

export default buildRoom({
  id: 'sala_amazonas',
  name: 'Sala Amazonas',
  music: 'm_sala_amazonas',
  flags: {
    sala_amazonas_climax_visto: 'bool · P4 · primera entrada del clímax 7.4 · P4 (versión corta), P0',
    sala_amazonas_carteles_n: 'int · P4 · sala_amazonas · +1 por Mirar carteles_amazonas · P4 (rotación)',
    sala_amazonas_orden_n: 'int · P4 · sala_amazonas · +1 por Usar orden_del_dia · P4',
    sala_amazonas_lector_cae: 'int · P4 · 7.4: caída del Lector (1-3; 0 de pie) · actors.js',
    sala_amazonas_estampida: 'bool · P4 · §4.4: Mercados ha huido por la puerta · P4 (presencia)',
    sala_amazonas_gervasio_agachado: 'bool · P4 · D4, floja «siguientes pasos»: Gervasio agachado · arte',
    sala_amazonas_fondo_abierto: 'bool · P4 · nunca se pone: walkbox `fondo` (api.setWalkbox) · arte',
    sala_amazonas_orden_visto: 'bool · PA · E5 §2.1.2 · Mirar orden_del_dia · opción de Gervasio',
    sala_amazonas_atasco: 'bool · PA · E5 §2.1.6 · Mercados encajados en la puerta · vías (E6: 20 s)',
    sala_amazonas_insiste_n: 'int · [coherencia] · insistencias a Gervasio (Acto II) · 3.ª: la tele',
    sala_amazonas_maripaz_exnovio: 'bool · [P11] · Maripaz ya ha dicho lo del exnovio',
    sala_amazonas_maripaz_amortiza: 'bool · [simplificación] · D1 antes de la estampida: Maripaz sigue aquí',
  },

  objects: [
    { id: 'sala_a_pajarera', name: 'puerta de los Despachos', exit: { room: 'pajarera', tipo: 'puerta' }, handlers: {
      ir: salir,
      usar: salir,
      abrir: 'Ya está abierta. Nadie sale. Es un hecho cultural.',
      cerrar: 'Si la cierro, esto se convierte en una reunión de verdad.',
      mirar: 'La puerta. Abierta. Nadie la usa: el orden del día no lo permite.',
    } },
    { id: 'cartel_salida', name: 'cartel de salida', handlers: {
      mirar: '«SALIDA: AL TERMINAR EL ORDEN DEL DÍA». La puerta está abierta y nadie sale.',
      coger: 'Si me lo llevo, no sabrán cuándo salir. Bueno, ya no lo saben.',
      hablar: 'Le pregunto cuándo termina el orden del día. Me mira como un pósit.',
      empujar: 'Empujo la puerta de al lado. Estaba abierta. Nadie lo había comprobado.',
    } },
    { id: 'proyector', name: 'proyector', when: 'acto_3_iniciado', state: 'diapo_247', color: '#B4E4FF', handlers: {
      mirar: async (api) => {
        if (api.getState('proyector') === 'diapo_248') await api.say('Diapositiva 248: «El viaje continúa». Ya no la mira nadie.');
        else await api.say('Diapositiva 247 de 400: «Sinergias exponenciales: el viaje».');
      },
      usar: 'Le doy a «siguiente». La 247 se queda. Tiene más estabilidad que yo.',
      empujar: 'Lo empujo un poco. Zumba, y la 247 aguanta.',
      cerrar: 'Si lo apago, Íñigo presenta a oscuras, y lo haría igual.',
      coger: 'Está atornillado al techo. Tadeo lo propuso para toda la web.',
    } },
    { id: 'orden_del_dia', name: 'orden del día', handlers: {
      mirar: async (api) => {
        if (api.flag('reunion_terminada')) await api.say('Todo tachado, hasta «Siguientes pasos». La tinta está corrida.');
        else {
          await api.say(['ORDEN DEL DÍA: 1. Previsión. 2. Previsión de la previsión. 3. Siguientes pasos.',
            'El punto 3. Nadie lo toca: dicen que muerde.']);
          api.setFlag('sala_amazonas_orden_visto', true);           // E5 §2.1.2: abre la pregunta a Gervasio
          api.objetivo.foco('reunion');                            // [simplificación] la reunión es opcional: la intenta
        }
      },
      usar: async (api) => {
        if (api.flag('reunion_terminada')) await api.say('Ya no queda nada que tratar. Es la pantalla más feliz del edificio.');
        else await api.say('Para tocar el punto 3 hay que decirlo en voz alta, a quien preside.');
      },
      coger: 'Es una pantalla. Si me la llevo, la reunión me sigue a casa.',
      'usar:ficha_pagina_7': 'La página 7 no sale en el orden del día. Se decide en el punto 3.',   // [bloqueos]
      hablar: 'Leo el punto 3 en voz baja. Fermín se estremece.',
    } },
    // §4.4: Maripaz incuba el planillo (8×3 px bajo ella). Se ve, no se coge: se negocia (D1).
    { id: 'planillo_bajo_maripaz', name: 'planillo', when: ['acto_2_iniciado', '!casilla_hueco', '!acto_3_iniciado'], handlers: {
      mirar: 'Asoma un borde del planillo. Página 7: «Colchones Siestatón». Encima, Maripaz.',
      coger: async (api) => { await sayM(api, 'Ese planillo tiene un hueco. Es mío hasta que alguien llame a Siestatón.'); },
      tirar: 'Tiro un milímetro. Maripaz pesa más que el planillo.',
      usar: 'Para usarlo tendría que levantarse Maripaz. Eso se negocia aparte.',
      empujar: 'Lo empujo hacia dentro y Maripaz se acomoda encima.',
    } },
    { id: 'minicruasanes', name: 'mini-cruasanes', handlers: {
      mirar: async (api) => { await api.say(['Ochenta mini-cruasanes para cuarenta periodistas.', 'Las matemáticas nunca fallan: no llegan.']); },
      coger: 'Queda medio. Es de Mercados: lo tienen en cartera.',
      usar: 'Me como una miga. Sabe a reunión de marzo.',
      empujar: 'Acerco la bandeja a Mercados. Ni la miran. Están en el punto 3.',
    } },
    { id: 'botellines', name: 'botellines', state: 'en_fila', states: ['en_fila', 'volando', 'tumbados'], handlers: {
      mirar: async (api) => {
        if (api.getState('botellines') === 'tumbados') await api.say('Catorce botellines por los suelos. Uno sigue en pie. Es de Mercados.');
        else await api.say('Catorce botellines sin abrir. Aquí nadie bebe: se nota que se piensa.');
      },
      coger: 'Si abro uno, me lo imputan como gasto de representación.',
      abrir: 'Abrir uno es asumir un gasto. Mejor me deshidrato con dignidad.',
      empujar: async (api) => { api.sfx(SFX.botellines); await api.say('Los alineo. Catorce en fila parecen un comité.'); },
    } },
    // la tele: Actos I-II, canales; Acto III, apagada hasta que la enciende Celestino en el clímax (estado `entrada_1`)
    // E5 §2.1.5: estados `buscando` (nieve, «BUSCANDO SEÑAL») y `gertrudis` (su LCD a pantalla completa, EN DIRECTO)
    { id: 'tele_amazonas', name: 'tele de videollamadas', states: ['normal', 'entrada_1', 'buscando', 'gertrudis'], handlers: {
      mirar: async (api) => {
        if (sinTurno(api)) { await teleBuscando(api); return; }   // E7 F2: la pista, donde se mira
        // [bloqueos] con la pregunta ya mandada desde el Vending: que se vea que la tele es la que falta
        if (api.flag('gertrudis_pregunta') && !api.flag('reunion_terminada')) { await api.say('«BUSCANDO SEÑAL». La pregunta de Gertrudis está esperando una pantalla.'); return; }
        if (api.getState('tele_amazonas') === 'entrada_1') await api.say('«ENTRADA 1»: el vestíbulo. Celestino retransmite.');
        else if (api.flag('acto_3_iniciado')) await api.say('Apagada. Solo el piloto rojo, en reposo. Se lo ha ganado.');
        else await api.say('Una tele de videollamadas. Pegatina: «PULSAR ENTRADA 3. NO, LA 2. NO».');
      },
      usar: (api) => teleSegunTurno(api, usarTele, { usar: true }),   // E7 F2: con «sin turno», Usar = Hablar
      hablar: (api) => hablarTele(api),                           // [PA] E6 §2.3: con «sin turno», el árbol `tele_sala`
      coger: 'Atornillada. Alguien temió que la tele se fuera antes que Mercados.',
      cerrar: (api) => teleSegunTurno(api, async (api) => {
        if (api.flag('acto_3_iniciado')) await api.say('Ya está apagada. Más apagada sería una sala de espera.');
        else await api.say('La apago y se enciende sola en «BUSCANDO SEÑAL».');
      }),
      // E5 §2.1.5 (pista 3): el móvil no sintoniza; el resto del juego, el genérico del móvil
      'usar:movil': async (api) => {
        if (api.flag('sala_becario_sin_turno') && !api.flag('reunion_terminada')) {
          await api.say('Desde mi móvil no me sintoniza nadie. Los once mil son de la cafetera.');
          return;
        }
        // [PA] E6 §4.3: el genérico del móvil se importa de items.js, no se copia
        const g = ITEMS.movil.handlers['usar:*'];
        if (typeof g === 'function') await g(api); else await api.say(g);
      },
    } },
    { id: 'caja_cables', name: 'caja de cables', when: '!acto_3_iniciado', handlers: {
      mirar: async (api) => { await api.say(['Catorce cables y siete adaptadores. Uno adapta un adaptador a otro.', 'Hay uno que encaja consigo mismo. Lo dejo así: es feliz.']); },
      usar: (api) => teleSegunTurno(api, usarTele, { usar: true }),   // «Usar con tele_amazonas: igual que Usar la tele» (E7 F2)
      coger: 'Si me llevo un cable, alguien no podrá presentar. Tentador.',
      abrir: 'Ya está abierta. Cierro la tapa y un cable me saluda por el hueco.',
      tirar: 'Tiro de un cable. Sale otro. Y otro. Es un truco de magia sin final.',
    } },
    { id: 'carteles_amazonas', name: 'carteles', when: '!acto_3_iniciado', handlers: {
      mirar: async (api) => { const n = rota(api, 'sala_amazonas_carteles_n'); await api.say(CARTELES[n % CARTELES.length]); },
      coger: '¿Coger un cartel? ¿Y elegir bando? Acabo de llegar a la sala.',
      'usar:movil': 'Les hago una foto. Así queda constancia de quién empezó.',
    } },
  ],

  actors: [
    // [simplificación] en el Acto III, solo con la Sala abierta (sin la reunión terminada estaba aquí y en la puerta)
    { id: GERV, when: (api) => (api.flag('acto_3_iniciado') ? !!api.flag('sala_abierta') : !api.flag('reunion_terminada')),
      pos: (v) => (v.flag('acto_3_iniciado') ? 'rincon' : 'preside'),
      murmurs: ['Eso, en todo caso, lo hablamos.'],     // E5 M29: fuera la de la salud · [PA] E6 E198: fuera «Diecinueve años…»
      handlers: {
        mirar: async (api) => {
          if (api.flag('acto_3_iniciado')) await api.say('Gervasio, de pie junto a su sillón. Con un café que no le han servido.');
          else await api.say('Gervasio preside. Lleva tanto en el punto 3 que ya lo tutea.');
        },
        hablar: async (api) => {
          if (!api.flag('acto_3_iniciado')) {
            await api.dialog('gervasio_reunion');
            // [coherencia] a la tercera insistencia, la tele recoge la pregunta sola (la escena de siempre, ya sintonizada)
            if (A.teleRecoge) { A.teleRecoge = false; await api.scene('sala_tele_gertrudis', { sintonizada: true }); }
            return;
          }
          // E2 §4.2.3: la reacción al adhesivo (una vez, compartida con la de Despachos)
          if (api.flag('bruno_con_banner') && api.once('pajarera_gervasio_banner')) { await sayG(api, 'Ese anuncio en la espalda... se agradece. Pero lo hablamos.'); return; }
          if (api.flag('lector_derribado')) await sayG(api, 'Diecinueve años y nadie lo había preguntado.');
          else if (api.flag('duelo_inigo_ganado')) await sayG(api, 'Lo que diga el Lector Medio. Que se está... Se está moviendo.');   // M34
          else await sayG(api, 'Yo aquí solo estoy en... en copia.');
        },
        'dar:cafe': async (api) => { await sayG(api, '¿Un café? ¿A mí? Esto no estaba en el orden del día.'); },
        'dar:acta_reunion': async (api) => { await sayG(api, 'No, no. El acta es tuya. Yo ya... Se ha cumplido.'); },
        'dar:*': async (api) => { await sayG(api, 'Eso lo coges tú, que tienes la agenda más limpia.'); },
        empujar: 'Gervasio no se mueve. Esquivar marrones da mucha estabilidad.',
      } },
    ...MERC.map(mercadosActor),
    // §5.9 · Maripaz en la Sala (Acto II hasta ganar D1), al fondo de la mesa, sentada en el planillo (E2 §4.3).
    // [simplificación] atiende aunque siga la reunión; si gana el D1 antes de la estampida, sigue en su silla hasta que la
    // reunión se acaba (y Bruno sale de la Sala: `sala_amazonas_maripaz_amortiza`); luego, en Comercial
    { id: MARIPAZ, when: ['acto_2_iniciado', '!acto_3_iniciado',
      (api) => !api.flag('casilla_hueco') || !api.flag('reunion_terminada') || !!api.flag('sala_amazonas_maripaz_amortiza')],
      murmurs: (v) => ['Entre esta silla y aquella cabe un roll-up. Lo he medido.', 'Esta reunión, con un pop-up al principio, ya sería rentable.',
        ...(v.flag('reunion_terminada') ? [] : ['Ahora no. Le estoy vendiendo el orden del día a Mercados.'])],
      handlers: {
        mirar: async (api) => {
          if (api.flag('casilla_hueco')) await api.say('Maripaz, Comercial. Con una tableta llena de anuncios.');
          else await api.say('Maripaz, Comercial. Sentada en el planillo, con una tableta llena de anuncios.');
        },
        hablar: async (api) => {
          // crítica 3 · punto 12: en las revanchas (D1 ya perdido) no hay pop-up obligatorio; solo antes del primer intento
          // [simplificación] desde la primera vez (ya no espera a la estampida); con el hueco ya libre, tampoco
          if (!api.flag('casilla_hueco') && !((api.flag('duel:maripaz:perdido_n') || 0) > 0)) await popupMaripaz(api);
          await api.dialog('maripaz_sala');
        },
        // [PA] E6 §4.3: «Has hecho clic en un anuncio…» se queda en Comercial; aquí, Usar = su Empujar
        usar: async (api) => { api.sfx('hit'); await sayM(api, MARIPAZ_PAGINA7); },
        coger: async (api) => { await sayM(api, '¿Cogerme? Antes, el formulario de contacto, cariño: catorce campos.'); },
        empujar: async (api) => { api.sfx('hit'); await sayM(api, MARIPAZ_PAGINA7); },
        'dar:ficha_pagina_7': async (api) => {
          if (api.flag('casilla_hueco')) await sayM(api, YA_SOLTADA);
          else await sayM(api, 'Una ficha sin hueco. El hueco lo tengo yo, aquí debajo.');
        },
        'dar:cafe': async (api) => { await sayM(api, '¿Café? Ya tengo. Y la taza lleva anuncio. Mira: Cafés Madrugón.'); },
        // [PA] E6 E202 y §4.3: `dar:pieza_opa` y `dar:correo_evaristo` caen en su `dar:*` (las dos se quedan en Comercial)
        'dar:*': async (api) => { await sayM(api, 'Si no lleva logo, no lo cojo. Y si lo lleva, lo cobro.'); },
      } },
    // E5 §5.4 / M24: antes del clímax el cartón no habla ni lleva globo; asiente (gesto) y Gervasio decide por él
    { id: LECTOR, when: 'acto_3_iniciado',
      murmurs: [],
      handlers: {
        mirar: async (api) => {
          if (api.flag('lector_derribado')) await api.say([BOCA_ABAJO, 'Por detrás: «Atrezo – Focus group 2014».']);
          else if (api.flag('chaqueta_en_lector')) await api.say('Junto a la pantalla, el Lector Medio, con la chaqueta de Ramírez. Asiente.');
          else await api.say('Junto a la pantalla, el Lector Medio. Asiente.');
        },
        hablar: async (api) => {
          if (api.flag('lector_derribado')) { await api.say(BOCA_ABAJO); return; }
          const g = aqui(api, GERV);
          if (g) await sayG(api, 'Lo que diga el Lector Medio.');
          await asentir(api);
          if (g) await sayG(api, '...Pues ya está decidido.');
        },
        empujar: async (api) => {
          if (api.flag('lector_derribado')) { await api.say('Ya está en el suelo. Empujarlo más sería ensañarse con un cartón.'); return; }
          if (!api.flag('duelo_inigo_ganado') || !climaxActivo(api)) { await api.say('Todavía no. Primero, por escrito.'); return; }
          await api.scene('climax_empujon');
        },
        coger: 'Lo levanto un poco. Pesa lo que un folio. Asiente igual.',
        tirar: 'No tiro de la chaqueta de Ramírez. Aún tiene que volver a por ella.',
        // [PA] E6 §4.3: «Usar adhesivo» → defecto (la del celo se queda en Despachos)
        'dar:*': 'Se lo enseño. Asiente. Antes le ha asentido al proyector.',
      } },
    { id: INIGO, when: 'acto_3_iniciado',
      murmurs: ['Si nadie pregunta, esto se aprueba solo. Es mi parte favorita.',          // E5 M30 (los de siempre, en Despachos)
        'Rotativa, en rojo. Papel, en rojo. Becario, en rosa.'],
      handlers: {
        mirar: async (api) => {
          if (api.flag('lector_derribado')) await api.say('Íñigo se busca en su matriz. Se ha encontrado. No le gusta el cuadrante.');
          else await api.say('Íñigo, de pie, con el portátil y un walkie de Eventos. Para él, la 247 avanza.');   // [P12]
        },
        hablar: async (api) => {
          if (api.flag('lector_derribado')) { await sayI(api, '«Prescindible. Caro.» Lo pone mi propia matriz.'); return; }
          if (api.flag('duelo_inigo_ganado')) { await sayI(api, 'Ni un gesto en contra. Ni una pregunta. El mejor lector que he tenido.'); return; }
          if (!climaxActivo(api)) { await sayI(api, '¿Vacante? Esto es una Reunión de Dirección. Los becarios no tienen voz.'); return; }
          await climaxReintento(api);
        },
        'dar:cafe': async (api) => { await sayI(api, '¿Café? Ahora no. Voy por la 247.'); },
        'dar:tarjeta_becario': async (api) => { await sayI(api, 'Ya te tengo en la matriz. Abajo a la izquierda.'); },
        'dar:ticket_n1': async (api) => { await sayI(api, POR_ESCRITO); },
        'dar:acta_reunion': async (api) => { await sayI(api, POR_ESCRITO); },
        'dar:*': async (api) => { await sayI(api, 'Ese input no escala.'); },
        empujar: 'No. Está presentando. Si le empujo, pasa a la diapositiva 248.',
      } },
  ],

  dialogs: {
    // [PA] E6 §2.3 · la tele, con «sin turno»: las opciones de Bruno son las del Vending (office.js `G0`), literal; la
    // tele dice una sola línea nueva (N3). Sin actor (globo de Bruno), sin saludo.
    tele_sala: {
      actor: null, start: 'TV0',
      nodes: {
        TV0: {
          options: [
            { text: 'Buenas noches, Gertrudis.',
              do: async (api) => {
                api.setState('tele_amazonas', 'buscando'); api.sfx('click');
                await api.wait(600);
                api.setState('tele_amazonas', 'gertrudis'); api.sfx('beep');
                await api.sayFrom('tele_amazonas', 'BUENAS NOCHES, SALA AMAZONAS.', GERTRUDIS_TV);
                return 'TV1';
              } },
            { text: 'Nada.', exit: true, silent: true },              // la tele, como estaba
          ],
        },
        TV1: {
          options: [
            { text: '¿Y cuáles son los siguientes pasos?',
              do: async (api) => { api.setFlag('gertrudis_pregunta', true); return 'exit'; } },
            { text: 'Nada. Gracias, Gertrudis.', exit: true,
              do: async (api) => { await api.sayFrom('tele_amazonas', TELE_E00, GERTRUDIS_TV); } },
          ],
        },
      },
    },
    // §5.9 · nodo GV_REUNION (Gervasio preside; Mercados y, en el Acto II, Maripaz)
    gervasio_reunion: {
      actor: GERV, start: 'GV_REUNION',
      onStart: async (api) => {
        if (!api.once('sala_amazonas_reunion_saludo')) {
          await sayG(api, 'Seguimos en el punto tres. Se avanza.');
          await reunionMaripaz(api);
          await maripazPideWeb(api);                       // (si la primera vez fue en el Acto I, sin Maripaz)
          return;
        }
        await sayG(api, REUNION_PUNTO_TRES);
        await reunionMaripaz(api);
        await maripazPideWeb(api);
        if (aqui(api, 'mercados_2')) await sayMe(api, 2, '¿Sigue siendo marzo?');
      },
      nodes: {
        GV_REUNION: {
          // [P15] seis opciones como mucho: «¿Y si votamos si votamos?» aparece al agotar «¿Puedo presidir yo un rato?»
          options: [
            { id: 'decide', text: '¿Qué se decide aquí?', once: true,
              do: async (api) => {
                await sayG(api, 'Se decide... Se está decidiendo por quien corresponda.');
                if (api.flag('chaqueta_en_lector')) await sayG(api, 'Y Ramírez, que ha vuelto. Asiente mucho.');
                await api.say('¿Y qué dice el Lector Medio?');
                await sayG(api, 'Aún no se le ha preguntado. Se le preguntará. En el punto cuatro.');
              } },
            { id: 'pagina', text: '¿Me deja la página 7?', once: true,
              do: async (api) => {
                await sayG(api, 'La página 7 se... Eso habría que... Tú, que tienes la agenda limpia...');
                await api.say('¿...que tengo la agenda limpia para qué?');
                await sayG(api, 'Para eso. Muy bien visto. Se toma nota.');
              } },
            { id: 'presidir', text: '¿Puedo presidir yo un rato?', once: true,
              do: async (api) => {
                api.pose(GERV, 'de_pie');
                await sayG(api, 'Toma. Se preside sentado. Yo voy a por... a por una cosa.');
                if (aqui(api, 'mercados_1')) await sayMe(api, 1, 'Gervasio, que es el becario.');
                await api.wait(500);
                api.pose(GERV, null);
                await sayG(api, '...Ya decía yo que se ofrecía muy rápido.');
              } },
            { id: 'votamos', text: '¿Y si votamos si votamos?', once: true, tras: 'presidir',
              do: async (api) => {
                if (aqui(api, 'mercados_1')) await sayMe(api, 1, 'Secundo.');
                if (aqui(api, 'mercados_3')) await sayMe(api, 3, 'Secundo.');
                await sayG(api, 'Se abre un turno de... Se abrirá. Cuando se cierre el punto tres.');
              } },
            // E5 §2.1.3: ya no termina la reunión: Gervasio le niega el turno al becario… y se lo da a «los conectados»
            // [bloqueos] la opción está siempre (antes pedía el café de Aurora y Mirar el orden del día, y sin eso no
            // salía): en el Acto I Gervasio dice qué falta (una página); repetida, vuelve a señalar a «los conectados»
            { id: 'pasos', text: 'Bueno... ¿y cuáles son los siguientes pasos?',
              do: async (api) => {
                if (!api.flag('aurora_conto_pasos') && !api.flag('acto_2_iniciado')) {
                  await sayG(api, 'Los siguientes pasos los pide quien trae página. ¿Tú traes página?');
                  return 'exit';
                }
                // [coherencia] insistir TAMBIÉN resuelve, con una escalada que enseña el puzle: 1.ª, la tele se enciende
                // sola en «BUSCANDO SEÑAL»; 2.ª, Gervasio señala la pantalla y la tele parpadea; 3.ª, la tele recoge la
                // pregunta (Gertrudis lo oye todo) y sale la escena de siempre. Hablar/Usar la tele y el Vending siguen.
                const n = api.inc('sala_amazonas_insiste_n');
                await api.wait(800);                                   // las tres cabezas se levantan y vuelven a bajar
                if (n >= 3) {
                  for (const id of [...MERC, GERV]) if (aqui(api, id)) api.faceActor(id, 'tele_amazonas');
                  api.setState('tele_amazonas', 'buscando'); api.sfx('click');
                  await api.wait(600);
                  api.setState('tele_amazonas', 'gertrudis'); api.sfx('beep');
                  await api.sayFrom('tele_amazonas', 'BUENAS NOCHES, SALA AMAZONAS.', GERTRUDIS_TV);
                  api.setFlag('sala_becario_sin_turno', true);
                  api.setFlag('gertrudis_pregunta', true);
                  A.teleRecoge = true;                                 // la escena, al cerrar el árbol (hablar de Gervasio)
                  return 'exit';
                }
                if (n === 2 || api.flag('gertrudis_pregunta')) {
                  api.faceActor(GERV, 'tele_amazonas');                // señala la pantalla
                  await api.anim(GERV, 'reach', 600);
                  await sayG(api, 'Las preguntas de los conectados entran por la pantalla, cuando hay señal.');
                  for (let i = 0; i < 3; i++) {                        // la tele parpadea
                    api.setState('tele_amazonas', 'buscando'); api.sfx('click'); await api.wait(260);
                    api.setState('tele_amazonas', 'normal'); await api.wait(200);
                  }
                } else {
                  api.setState('tele_amazonas', 'buscando'); api.sfx('click');                // la tele se enciende sola
                  await sayG(api, 'Los becarios no tienen turno. Pregunta la mesa... y los conectados.');
                  if (aqui(api, 'mercados_2')) api.faceActor('mercados_2', 'tele_amazonas');   // Rogelio mira la tele
                  await api.wait(1200);
                  api.setState('tele_amazonas', 'normal');
                }
                api.setFlag('sala_becario_sin_turno', true);
                api.objetivo.foco('turno');                            // [simplificación] el turno, opcional: lo intenta
                return 'exit';                                         // no gasta «Me voy.»
              } },
            { id: 'reservada', text: '¿Quién tiene reservada la sala?', once: true,
              reply: 'Ramírez. Los viernes a las 20:59.',
              lines: [['player', '¿Y dónde está Ramírez?'], [GERV, 'Desayunando. La reserva se respeta: puede volver en cualquier momento.']] },
            // [N4] en el hueco de la reserva: la excusa de Gervasio (va a la copa)
            { id: 'cena', text: '¿Viene a la cena de Navidad?', once: true, tras: 'reservada', reply: 'Se irá. A la copa.' },
            { id: 'adios', text: 'Me voy.', exit: true, reply: 'Se toma nota. No la tomo yo, pero se toma.' },
          ],
        },
      },
    },
    // E2 §4.3 · Maripaz en la Sala, tras la estampida (antes del menú, el pop-up: `popupMaripaz`)
    maripaz_sala: {
      actor: MARIPAZ, start: 'MP_SALA',
      nodes: {
        MP_SALA: {
          options: [
            { text: 'Siestatón no ha confirmado la página 7.', if: '!casilla_hueco',
              do: async (api) => {
                // [P11] el CMS es condición del HUECO: con la web caída, Maripaz no pasa a Siestatón a la web y no hay
                // duelo (cada vez que se le pregunte mientras siga caída); con el CMS vivo, la escena de siempre
                if (!api.flag('cms_vivo')) {
                  if (!api.flag('sala_amazonas_maripaz_exnovio')) {
                    api.setFlag('sala_amazonas_maripaz_exnovio', true);
                    await ochoMeses(api);
                  }
                  await sayM(api, ['Aunque la web no publica desde las cuatro.', 'Arréglala y te lo pongo por escrito.']);
                  api.setFlag('maripaz_pide_web', true);
                  return 'exit';
                }
                if ((api.flag('duel:maripaz:perdido_n') || 0) > 0) await sayM(api, INTRO_REVANCHA);
                else {
                  if (!api.flag('sala_amazonas_maripaz_exnovio')) {
                    await ochoMeses(api);
                  }
                  await planteamientoD1(api);
                }
                await api.duel('maripaz');
                return 'exit';
              } },
            { text: '¿Qué hace usted con el planillo?', once: true, if: '!casilla_hueco', do: paginaSegunComercial },
            { text: '¿Y si la gente no quiere anuncios?', once: true,
              reply: ['Para eso está la X. Cada mes la hago un poco más pequeña.', 'Nadie se ha quejado. No la encuentran.'] },
            { text: 'Luego vuelvo.', exit: true, reply: 'Aquí estaré. Si me cierras, vuelvo a aparecer.' },
          ],
        },
      },
    },
  },
  duels: { inigo: duelInigo, maripaz: duelMaripaz },
  scenes: {
    climax_entrada: climaxEntrada,
    climax_empujon: climaxEmpujon,
    d1_siestaton: d1Siestaton,
    sala_tele_gertrudis: teleGertrudis,
  },
  defaults: {},
  ambient: [],

  // E5 §2.1.6 (anuncio a los 20 s quietos con el atasco abierto, E6 §2.2) y §2.6 (señal tras el clímax: crujido y megafonía)
  update(api, dt) {
    if (api.flag('sala_amazonas_atasco')) return;           // [P11] el atasco es escena (`resolverAtasco`)
    if (!api.flag('duelo_inigo_ganado') || api.flag('lector_derribado') || !climaxActivo(api)) return;
    if (api.flag('sala_amazonas_lector_cae')) return;          // la caída manda (climaxEmpujon)
    const tb = tambaleo(api.game.time);
    if (tb === 'tamb3' && S.tamb !== 'tamb3' && aqui(api, LECTOR)) api.sfx('crujido');
    S.tamb = tb;
    // el reloj cuenta el tiempo SIN ACTUAR (el ratón no cuenta): no se para con los globos que no son del jugador
    // (murmullos, ambiente, la propia megafonía), que si no retrasan la tercera hasta pasado el minuto
    if (!sinActuar(api)) return;
    S.quieto += dt;
    if (!api.quieto()) return;                                 // …pero la megafonía no pisa un globo: espera a que acabe
    for (let i = 0; i < MEGAFONIA_TAMBALEO_S.length; i++) {
      if (S.quieto >= MEGAFONIA_TAMBALEO_S[i] && api.once('sala_lector_meg_' + i)) {
        api.megafonia('celestino', MEGAFONIA_TAMBALEO[i], { etiqueta: 'MEGAFONÍA' });
        break;
      }
    }
  },

  async onEnter(api) {
    S.quieto = 0; S.tamb = null;
    A.ctl = null; A.resolviendo = false; A.quieto = 0;
    // E5 §2.1.6: una partida cargada (o una sala reabierta) con el atasco a medias se resuelve EN SILENCIO
    if (api.flag('sala_amazonas_atasco')) {
      api.setFlag('sala_amazonas_atasco', false);
      api.setFlag('sala_amazonas_estampida', true);
      api.setFlag('reunion_terminada', true);
      for (const id of MERC) if (aqui(api, id)) api.placeActor(id, null);
      if (aqui(api, GERV)) api.placeActor(GERV, null);
      api.refreshActors();
    }
    { const st = api.getState('tele_amazonas'); if (st === 'buscando' || st === 'gertrudis') api.setState('tele_amazonas', 'normal'); }
    // idempotente (también al cargar): tras la estampida, los botellines siguen tumbados hasta el Acto III; tras el
    // ¡PLOF!, otra vez tumbados y el Lector, en el suelo
    const bot = api.flag('lector_derribado') ? 'tumbados'
      : (api.flag('reunion_terminada') && !api.flag('acto_3_iniciado')) ? 'tumbados' : 'en_fila';
    if (api.getState('botellines') !== bot) api.setState('botellines', bot);
    if (api.flag('sala_amazonas_lector_cae')) api.setFlag('sala_amazonas_lector_cae', 0);
    if (api.flag('sala_amazonas_gervasio_agachado')) api.setFlag('sala_amazonas_gervasio_agachado', false);
    if (api.getState('tele_amazonas') === 'entrada_1' && !api.flag('lector_derribado')) api.setState('tele_amazonas', 'normal');
    // [C1] 17: la primera vez que Bruno entra en la Sala en el Acto II, con la reunión en marcha, la reunión suena sola
    // (sin texto nuevo: es el saludo del árbol de Gervasio, que ya no se repite al hablarle)
    if (!api.restoring && api.flag('acto_2_iniciado') && !api.flag('acto_3_iniciado') && !api.flag('reunion_terminada')
      && aqui(api, GERV) && api.once('sala_amazonas_reunion_saludo')) await reunionSuena(api);
    // P16: «Usar puerta_sala con todo» (lo abre P2) → escena 7.4 y duelo D4. Nunca tras ganar.
    if (climaxActivo(api) && !api.flag('duelo_inigo_ganado')) await api.scene('climax_entrada');
  },
}, art);

// ---------------------------------------------------------------- [PA] E5 §2.1 · «Pregunta del público» y el atasco
// Estado de módulo (no se guarda: con el atasco abierto no se puede guardar, y `onEnter` lo pone a cero).
const S = { quieto: 0, tamb: null };                       // §2.6: segundos de tiempo quieto tras D4; último fotograma
const A = { ctl: null, resolviendo: false, quieto: 0, teleRecoge: false };    // §2.1.6: el atasco (ctl de api.estampida), reloj de 20 s
/** §2.6 · ¿el jugador está sin actuar? Como `api.quieto()` (engine/efectos.js `quiet`), pero los globos que no
 *  bloquean (murmullos, ambiente, megafonía) no cuentan como actividad. */
function sinActuar(api) {
  if (api.quieto()) return true;
  const g = api.game;
  if (g.mode !== 'play' || !g.room) return false;
  if (g.busy || g.acting || g.choice || g.itemPick || g.menu || g.phone || g.detalle || g.hud || g.card || g.apagon || g.burst) return false;
  if (g.cutscene > 0 || g.inDialog > 0 || g.duelInfo) return false;
  if (g.notices.some(n => g.realTime < n.until)) return false;
  return g.speeches.every(s => !s.blocking);
}

/** §5.4 · el Lector Medio asiente (gesto, sin globo). */
async function asentir(api, id = LECTOR) {
  const j = api.flag('chaqueta_en_lector') ? 'j' : '';
  api.vestir(id, 'tamb2' + j); api.sfx('paper'); await api.wait(350); api.vestir(id, null);
}

/** §3.1 · Usar la tele con `gertrudis_pregunta`: Gertrudis pregunta en directo, estampida y atasco en la puerta. Al acabar
 *  la cinemática el control vuelve al jugador con `sala_amazonas_atasco` puesto (en modo rápido, vía `anuncio` aquí).
 *  [PA] E6 §2.3.3: con `opts.sintonizada` (árbol `tele_sala`) la tele ya está en `gertrudis`: sin «BUSCANDO SEÑAL».
 *  [PA] E6 §2.2.2: al final, plano de la puerta (1 s), los tres se giran hacia Bruno y él pregunta «¿Necesitan ayuda?». */
async function teleGertrudis(api, opts = {}) {
  await api.cutscene(async () => {
    if (!opts.sintonizada || api.getState('tele_amazonas') !== 'gertrudis') {
      api.setState('tele_amazonas', 'buscando'); api.sfx('click');
      await api.wait(600);
    }
    api.setState('tele_amazonas', 'gertrudis'); api.sfx('beep');
    for (const id of [...MERC, GERV]) if (aqui(api, id)) api.faceActor(id, 'tele_amazonas');
    if (aqui(api, 'mercados_2')) await sayMe(api, 2, '¡Se ve! ¡Por fin se ve la pantalla!');
    await api.sayFrom('tele_amazonas', 'PREGUNTA DEL PÚBLICO: ¿Y CUÁLES SON LOS SIGUIENTES PASOS?', GERTRUDIS_TV);
    await api.wait(1200);                              // silencio; tiembla un botellín
    api.shake(200, 1);
    await sayG(api, 'Pregunta de un conectado. Consta. Los... siguientes...');
    api.pose('mercados_1', 'de_pie');
    await sayMe(api, 1, 'El siguiente paso sería...');
    await sayMe(api, 2, '¡No lo digas!');
    await sayG(api, 'Eso se podría ver en una reunión. De siguientes pasos.');
    await sayMe(api, 3, '¿Y quién la convoca?');
    for (const id of [...MERC, GERV]) if (aqui(api, id)) api.faceActor(id, 'tele_amazonas');   // todos miran a la tele
    await api.wait(700);
    await api.sayFrom('tele_amazonas', CONVOCADA, GERTRUDIS_TV);
    // ¡estampida! sillas atrás, el dominó de botellines; salen por detrás de la mesa y se encajan en la puerta
    for (const id of MERC) api.pose(id, 'de_pie');
    api.sfx(SFX.sillas); api.shake(500, 2);
    api.setState('botellines', 'volando'); api.sfx(SFX.botellines);
    api.setWalkbox('fondo', true);
    let ctl = null;
    try {
      ctl = await api.estampida(MERC, { puerta: PUERTA, esperar: true, enAtasco: async (api, c) => {
        for (let i = 0; i < MERC.length; i++) { c.alFrente(MERC[i]); await sayMe(api, i + 1, MERCADOS_ATASCO[i]); }
      } });
    } finally { api.setWalkbox('fondo', false); }
    api.setState('botellines', 'tumbados');
    A.ctl = ctl; A.quieto = 0; A.resolviendo = false;
    api.setFlag('sala_amazonas_atasco', true);
    api.sinGuardar(true);                              // §2.1.6: nada de guardar con el atasco abierto
    // [PA] E6 §2.2.2: el atasco se anuncia (dentro de la cinemática: no se come segundos del plazo de 20 s)
    api.cameraTo(PUERTA[0] + 30); api.shake(200, 1);  // plano de la puerta, 1 s: los tres tiemblan encajados
    await api.wait(700);
    for (const id of MERC) if (aqui(api, id)) api.faceActor(id, api.player);   // se giran hacia Bruno, sin soltarse
    // [I2] Bruno da un par de pasos hacia la puerta antes de preguntar (la Sala mide 320 px: no hay travelling que
    // diga «mira ahí»; el paso de Bruno une la pregunta con los tres encajados). Sin texto nuevo.
    const p = api.game.player, hacia = Math.max(PUERTA[0] + 100, Math.round(p.x) - 44);
    if (p.x - hacia > 8) await api.walkTo(hacia, p.y);
    api.faceActor(api.player, MERC[0]);
    await api.say('¿Necesitan ayuda?');                // nadie contesta
    await api.wait(600);
    api.cameraFollow();
  });
  await resolverAtasco(api);                           // [P11] el atasco se resuelve solo, justo después
}

/** [P11] El atasco de la puerta, escena AUTOMÁTICA justo después de «¿Necesitan ayuda?» (antes era jugable, con cuatro
 *  vías y el anuncio a los 20 s): el anuncio de cinco segundos de Maripaz, los tres se miran, plop, Jacinto vuelve a por
 *  el medio cruasán, «Se levanta la sesión», `reunion_terminada` y Maripaz. El jugador recupera el control al final. */
async function resolverAtasco(api) {
  if (!api.flag('sala_amazonas_atasco')) { A.resolviendo = false; return; }
  if (A.resolviendo) return;
  A.resolviendo = true;
  const ctl = A.ctl;
  api.game.salaAtasco = { via: 'anuncio', regreso: false };                  // solo para las pruebas
  try {
    await api.cutscene(async () => {
      if (aqui(api, MARIPAZ)) {
        // Maripaz, de pie, con la tableta en alto (nadie la mira)
        api.pose(MARIPAZ, 'de_pie'); api.faceActor(MARIPAZ, 'left'); api.sostener(MARIPAZ, tabletaEnAlto);
        try { await sayM(api, '¡Un momento! ¡Antes de salir, un anuncio de cinco segundos!'); }
        finally { api.sostener(MARIPAZ, null); api.pose(MARIPAZ, null); api.faceActor(MARIPAZ, 'down'); }
      }
      // los tres de Mercados se miran
      if (aqui(api, MERC[0]) && aqui(api, MERC[1])) { api.faceActor(MERC[0], MERC[1]); api.faceActor(MERC[1], MERC[0]); }
      if (aqui(api, MERC[2])) api.faceActor(MERC[2], MERC[1]);
      await api.wait(700);
      // plop, plop, plop
      if (ctl && ctl.activo) await ctl.soltar();
      for (const id of MERC) if (aqui(api, id)) api.placeActor(id, null);
      api.setFlag('sala_amazonas_atasco', false);
      api.setFlag('sala_amazonas_estampida', true);
      api.setState('botellines', 'tumbados');
      api.setState('tele_amazonas', 'normal');
      // Jacinto vuelve corriendo a por el medio cruasán (la línea del cruasán, que era una de las salidas, pasa aquí)
      await api.wait(400); api.sfx('door'); api.game.salaAtasco.regreso = true;
      const v = api.game && api.game.actors && api.game.actors.mercados_3;
      const v0 = v && v.speed;
      try {
        if (v) v.speed = v0 * 2.4;
        api.placeActor('mercados_3', 'sala_amazonas', PUERTA[0], PUERTA[1], 'right');
        api.pose('mercados_3', 'de_pie');
        await api.walkActor('mercados_3', 204, 120);
        api.faceActor('mercados_3', 'up');
        await api.anim('mercados_3', 'reach', 300);
        await sayMe(api, 3, '¡Ese medio cruasán es mío! ¡Lo he cobrado dos veces!');
        await api.walkActor('mercados_3', PUERTA[0], PUERTA[1]);
      } finally {
        if (v) v.speed = v0;
        api.placeActor('mercados_3', null);
      }
      api.sfx('door');
      // Gervasio levanta la sesión ante una sala vacía (salvo Maripaz) y sale el último
      if (aqui(api, GERV)) {
        api.sostener(GERV, 'movil');
        api.pose(GERV, 'de_pie');
        await sayG(api, 'Se levanta la sesión. Lo hablamos.');
        await api.walkActor(GERV, PUERTA[0], PUERTA[1]);
        api.sostener(GERV, null);
        api.sfx('door'); api.shake(250, 1);                                  // portazo
      }
      api.setFlag('reunion_terminada', true);                                // Gervasio sale de la sala (su `when`)
      api.pose(GERV, null);
      await api.wait(500);
      if (!aqui(api, MARIPAZ)) return;
      api.face(MARIPAZ);
      await api.say('¿Usted no huye?');
      // [simplificación] con el D1 ya ganado, sin planillo: lo de la página 7 se omite; y sigue aquí hasta que Bruno sale
      if (api.flag('casilla_hueco')) {
        api.setFlag('sala_amazonas_maripaz_amortiza', true);
        await sayM(api, '¿Huir? Esta sala la tengo pagada hasta las nueve, cariño. La amortizo.');
        return;
      }
      await sayM(api, ['¿Huir? Esta sala la tengo pagada hasta las nueve, cariño. La amortizo.',
        'Y estoy sentada en el planillo. La página 7 no se mueve sin mí.']);
    });
  } finally {
    if (!api.flag('reunion_terminada')) {                                    // (una cinemática cortada a medias)
      api.setFlag('sala_amazonas_atasco', false); api.setFlag('sala_amazonas_estampida', true); api.setFlag('reunion_terminada', true);
    }
    api.sinGuardar(false);
    A.ctl = null; A.resolviendo = false; A.quieto = 0;
  }
}
