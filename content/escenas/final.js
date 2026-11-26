// ESCENA FINAL — P1 (docs/guion2/PLAN_COMEDIA.md §9 entero; ENMIENDA E1: epílogo y créditos sin Infografía ni Diseño).
// La registra content/rooms/vestibulo.js.
//
//   await api.scene('final')       (alias: 'epilogo')
//
// La lanza el clímax (P4) al terminar la escena 7.4, como ÚLTIMA instrucción de su script: cuando el jugador sale de los
// créditos el juego vuelve al título y ya no hay partida.
// Orden ([N14] [N17], docs/GUION_PROPUESTA_LIMPIO.md «Final y epílogo»): «Sábado, 0:50.» → el reservado del Mesón La
// Bobina (sala `meson`, solo de escena: el menú, el roscón y el haba, Celestino y los primeros ejemplares, la bufanda del
// Ibex, Íñigo y la foto de 1998, Maripaz y su banner a rotulador, Evaristo —siempre—, Pilar con las croquetas, Ramírez
// en la silla de Bruno, la plaza 1, Yoli) → la abuela («Abrígate tú.» → «¡Me ha contestado el periódico!») → fundido,
// `juego_terminado` → tarjeta fija FE DE ERRATAS (`api.tarjeta`) → créditos cortos (`api.ending`, con la viñeta de
// Aurora y el LCD de Gertrudis) → título.
// Nada después: ni poscréditos ni impresora. En modo rápido de pruebas (`__game.skipText(true)`) todo se resuelve al
// instante; el estado de la partida terminada queda en `__game.state().finished`.
import { PAL, rect, hline, vline, frameRect, gradV, ellipse, line, glow } from '../../engine/draw.js';
import { drawText, LINE_H } from '../../engine/font.js';
import { estilo as estiloHoja, partir, mayus, pintar as pintarHoja, ANCHO as ANCHO_HOJA } from '../../engine/hoja.js';
import game from '../game.js';
import PIEZAS from '../rooms/pecera.titulador.datos.js';
/** [N-FAX] la hoja que trae Celestino (la línea no cambia). */
const PLAZA_1 = 'PLAZA 1. NO LA USO DESDE 1997. TUYA, CHAVAL. QUE NADIE ME DESEE NADA.';

/** ENMIENDA E4 S6: «Bruno. {Tus mejillones}: un millón cien mil. Nadie pasó del titular.» — `epi` del asunto ganador
 *  (`discover_ganador`, paso 40); sin ganador (extra XE3 sin vuelta a la Redacción), la opa en Discover. */
export function lineaDiscover(api) {
  const id = api.flag('discover_ganador');
  const s = id ? PIEZAS.asuntos.find(x => x.id === id) : null;
  return s && s.epi ? `Bruno. ${s.epi}: un millón cien mil. Nadie pasó del titular.` : 'Bruno. Tu opa en Discover: un millón cien mil. Nadie pasó del titular.';
}
import { SITIOS, drawCajaInigo, drawFotoEnMano, drawCruasan, drawPeriodicoMaripaz, drawCargaCelestino, drawBandejaPilar,
  drawPeriodicoBruno, detalleHaba, detalleFoto, detalleMenu } from '../rooms/art/meson.art.js';

const C = 'celestino', A = 'abuela_remedios', Y = 'yoli_tendencias', R = 'ruben', I = 'inigo_sinergia', MP = 'maripaz_remitido',
  EV = 'evaristo_salvedad', RA = 'ramirez', PI = 'pilar_escaleta';
const LH = LINE_H + 2;

// ------------------------------------------------------------------ plano detalle: la página 7
// Titular en tipografía de periódico (negrita a doble tamaño, filetes, columnas, firma en rojo). Coordenadas de PANTALLA
// dentro del marco r = { x, y, w, h } (api.detalle, engine/detalle.js).
export function paginaSiete(g, r) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, '#e8e0c8');
  for (let yy = y; yy < y + h; yy += 2) hline(g, x, yy, w, (yy & 2) ? '#e4dcc2' : '#ece4cc');            // papel con grano
  rect(g, x, y, w, 2, '#d8cfb0'); rect(g, x, y + h - 2, w, 2, '#d8cfb0');
  drawText(g, 'elincontable.es', x + 5, y + 2, '#141220', { outline: null, bold: true });
  drawText(g, 'SÁBADO · PÁGINA 7', x + w - 5, y + 3, '#5a4a38', { outline: null, align: 'right' });
  rect(g, x + 4, y + 15, w - 8, 2, '#141220'); hline(g, x + 4, y + 18, w - 8, '#141220');
  for (let c = 0; c < 2; c++) for (let ly = y + 21; ly < y + 33; ly += 2) hline(g, x + 5 + c * 36, ly, 31 - ((ly * 7 + c * 5) % 7), '#a89c80');
  rect(g, x + 78, y + 21, 1, 12, '#a89c80');
  rect(g, x + 4, y + 36, w - 8, 2, '#141220');
  drawText(g, 'Hidrovoltia lanza', x + (w >> 1), y + 37, '#0c0a12', { outline: null, bold: true, align: 'center', scale: 2 });
  drawText(g, 'una opa', x + (w >> 1), y + 51, '#0c0a12', { outline: null, bold: true, align: 'center', scale: 2 });
  drawText(g, 'sobre Banco Robledal', x + (w >> 1), y + 76, '#2a2418', { outline: null, bold: true, align: 'center' });
  hline(g, x + 40, y + 87, w - 80, '#141220');
  drawText(g, 'Por Bruno Pellejo', x + (w >> 1), y + 89, '#b02a22', { outline: null, align: 'center' });
}

// la pantalla del móvil con los comentarios de la pieza (modo aplicación de engine/phone.js)
const COMENTARIOS = (conRespuesta) => ({
  title: 'Comentarios', hora: '0:58',                                         // [N14] el epílogo es a las 0:50
  rows: [
    { text: 'Página 7: la opa', sub: 'Por Bruno Pellejo' },
    { text: 'abrígate', sub: 'Abrígate.' },
    ...(conRespuesta ? [{ text: 'Bruno Pellejo', sub: 'Abrígate tú.', dot: true }] : []),
  ],
});

// ------------------------------------------------------------------ escena
/** Entra alguien por la puerta de la calle (se abre y se cierra) y se para en `at`, de cara a Bruno. */
async function entra(api, id, at = SITIOS.visita, { sostener, mientras } = {}) {
  const p = SITIOS.puerta;
  api.placeActor(id, 'meson', p[0], p[1], p[2]); api.show(id);
  if (sostener) api.sostener(id, { draw: sostener });
  api.setState('meson.puerta_calle', 'abierta'); api.sfx('door');
  if (mientras) { api.background(async (b) => { await b.walkActor(id, at[0], at[1]); }); await mientras(); }
  await api.walkActor(id, at[0], at[1]);
  api.setState('meson.puerta_calle', 'cerrada');
  api.faceActor(id, 'bruno');
}
/** Sale a la calle por la misma puerta. */
async function sale(api, id) {
  const p = SITIOS.puerta;
  await api.walkActor(id, p[0], p[1]);
  api.setState('meson.puerta_calle', 'abierta'); api.sfx('door');
  api.hide(id);
  await api.wait(250);
  api.setState('meson.puerta_calle', 'cerrada');
}

async function final(api) {
  const S = SITIOS;
  await api.cutscene(async () => {
    await api.fadeOut(700);
    api.music('m_final', 2);
    await api.narrate('Sábado, 0:50.');
    // --- [N14] el reservado del Mesón La Bobina, pegado a la rotativa. Bruno, en la cabecera, con el abrigo puesto; a su
    // lado, Brais, que mira por la ventana la nave de la Benita. En el centro, el roscón de la cena, entero.
    api.placeActor(R, 'meson', S.ruben[0], S.ruben[1], S.ruben[2]); api.show(R); api.pose(R, 'tras_mesa');
    await api.goto('meson', 'inicio');
    await api.fadeOut(0);
    // (una partida guardada a mitad del epílogo lo vuelve a ver entero: todo, como al principio)
    for (const id of ['bruno', C, R, I, MP, EV, PI, RA, Y]) { api.vestir(id, null); api.sostener(id, null); }
    for (const id of [C, I, MP, EV, PI, RA, Y]) if (api.actorPos(id) && api.actorPos(id).room === 'meson') api.hide(id);
    api.setState('meson.roscon_cena', 'entero'); api.setState('meson.jamon_ramirez', 'mesa'); api.setState('meson.puerta_calle', 'cerrada');
    for (const o of ['fardo_periodicos', 'jamon_ramirez', 'croquetas']) api.hide('meson.' + o);
    api.show('meson.foto_1998');
    api.placeActor('bruno', 'meson', S.bruno_sentado[0], S.bruno_sentado[1], S.bruno_sentado[2]); api.show('bruno');
    api.pose('bruno', 'sentado');
    await api.fadeIn(900);
    await api.wait(700);
    // el menú de la cena (con el faldón de Siestatón debajo del postre si Maripaz lo patrocinó; si no, limpio)
    const faldon = !!api.flag('cena_patrocinada');
    await api.detalle({ titulo: 'MENÚ', w: 132, h: 96, oscurecer: 0.45, ms: 1800, draw: (g, r) => detalleMenu(g, r, faldon) });

    // Bruno corta el roscón. Plano detalle: en su trozo, el haba. Mira a un lado. Al otro. La esconde debajo del plato.
    await api.anim('bruno', 'reach', 600);
    api.sfx('paper');
    api.setState('meson.roscon_cena', 'cortado');
    await api.detalle({ w: 150, h: 70, oscurecer: 0.45, ms: 1600, draw: detalleHaba });
    api.faceActor('bruno', 'right'); await api.wait(500);
    api.faceActor('bruno', 'left'); await api.wait(500);
    await api.anim('bruno', 'reach', 400);
    await api.say('Este año no ha salido el haba.');

    // Se abre la puerta. Celestino, con la bufanda del Ibex, un fardo de periódicos al hombro y, bajo el otro brazo, el
    // jamón de la pila de Ramírez, por si viene.
    await entra(api, C, [266, 130], { sostener: drawCargaCelestino });
    await api.sayAs(C, '¡Primeros ejemplares! ¡Recién salidos de la Benita! ¡Todavía manchan!');
    await api.anim(C, 'reach', 500);
    api.sostener(C, null);
    api.sfx('drop'); api.shake(150, 1);
    api.show('meson.fardo_periodicos'); api.show('meson.jamon_ramirez');
    await api.walkActor(C, S.celestino[0], S.celestino[1]);
    api.faceActor(C, 'right');
    // Bruno coge uno. Plano detalle: la página 7.
    api.pose('bruno', null);
    await api.walkTo(S.bruno[0], S.bruno[1]); api.face('right');
    await api.anim('bruno', 'reach', 400);
    api.sfx('paper');
    api.sostener('bruno', { draw: drawPeriodicoBruno });
    api.face(C);
    await api.detalle({ titulo: 'PÁGINA 7', x: 40, y: 3, w: 240, h: 100, draw: paginaSiete, color: '#f2ecd8', oscurecer: 0.55,
      lines: [['player', 'Bien escrito. Bruno. Pellejo. Con jota y dos eles.']] });
    await api.sayAs(C, '¡Hidrovoltia se lanza a por el Robledal! ¡Eso es opa, árbitro!');
    await api.say('Celestino, que la noticia es mía.');
    await api.sayAs(C, '¿Tú eres el nuevo?');
    await api.say('No. Soy Bruno Pellejo.');
    await api.wait(1000);
    await api.sayAs(C, '...Pues bienvenido, Bruno Pellejo. Ya te ve hasta el torno.');
    // [N17] Celestino, sin decir nada, le enrolla al cuello la bufanda del Ibex (antes de la llamada)
    await api.walkActor(C, S.bruno[0] - 20, S.bruno[1]);
    await api.anim(C, 'reach', 900);
    api.vestir('bruno', 'con_bufanda');                  // unos píxeles: la bufanda verde con la raya roja, ya en Bruno
    api.vestir(C, 'sin_bufanda');
    api.sfx('pickup');
    await api.wait(700);
    await api.walkActor(C, S.celestino[0], S.celestino[1]); api.faceActor(C, 'right');

    // Entra Íñigo con una caja (sus pósits, la matriz y el portátil)
    await entra(api, I, S.visita, { sostener: drawCajaInigo,
      mientras: async () => { await api.sayAs(C, '¡Y entra el consultor por la banda! ¡Con la caja! ¡Con...!'); } });
    await api.wait(900);                                                       // deja de narrar; le mira la cara
    // luego mira la pared: una foto enmarcada, «Comida de verano, 1998». Al fondo, un chico pálido con un táper.
    api.faceActor(C, 'up');
    await api.wait(500);
    await api.detalle({ w: 150, h: 96, oscurecer: 0.5, draw: detalleFoto,
      lines: [[C, '¿Íñigo? ¿El becario de marzo del 98? ¡Sales en la foto!']] });
    api.faceActor(C, I); api.faceActor(I, C);
    await api.sayAs(I, 'Yo no fui becario. Fui un perfil junior con mucho recorrido.');
    await api.sayAs(C, 'Cuatro meses. Sin baja. Saliste por la puerta de la calle con un táper.');
    // silencio largo. Íñigo mira la foto. La descuelga.
    await api.walkActor(I, S.foto[0], S.foto[1]); api.faceActor(I, 'up');
    await api.wait(1500);
    await api.anim(I, 'reach', 500);
    api.hide('meson.foto_1998'); api.sfx('pickup');
    api.sostener(I, { draw: (g, x, y, s, dir) => { drawCajaInigo(g, x, y, s, dir); drawFotoEnMano(g, x, y - 9); } });
    await api.wait(500);
    await api.sayAs(I, '...Me la quedo.');
    api.face(I);
    await api.say('¿Y qué hiciste después?');
    api.faceActor(I, 'bruno');
    await api.sayAs(I, 'Me fui. Y volví facturando. Es lo que se hace.');
    await api.say('Yo no voy a hacer eso.');
    await api.sayAs(I, 'Eso dije yo. Con esas palabras.');
    await api.anim(I, 'reach', 400);                                           // mete la foto en la caja
    api.sostener(I, { draw: (g, x, y, s, dir) => drawCajaInigo(g, x, y, s, dir, true) });
    await api.sayAs(I, 'Suerte, Bruno.');
    await api.wait(1200);                                                      // primera vez que dice su nombre; Bruno no contesta
    await sale(api, I);                                                        // sale a la calle con su caja

    // Entra Maripaz con el periódico abierto por la página 7 y un rotulador
    await entra(api, MP, S.visita, { sostener: drawPeriodicoMaripaz });
    api.face(MP);
    await api.sayAs(MP, ['Página 7. Tu noticia, entera. Ni un anuncio. Me ha dolido, cariño.',
      'Aunque mira: entre línea y línea todavía cabía un banner.']);
    await api.anim(MP, 'reach', 700);                                          // lo dibuja con el rotulador, entre dos líneas
    api.sostener(MP, { draw: (g, x, y, sc, dir) => drawPeriodicoMaripaz(g, x, y, sc, dir, true) });
    api.sfx('click');
    await api.wait(500);
    await api.say('Es papel. No se le puede hacer clic.');
    await api.sayAs(MP, 'Eso te lo arreglo con un pop-up. De cartulina.');
    api.faceActor(MP, 'left');
    await api.anim(MP, 'reach', 300);
    api.sfx('hit'); api.shake(150, 1);                                         // golpe de mazo en el fardo. Pum.
    await api.wait(400);
    await sale(api, MP);                                                       // sale a la calle

    // Entra don Evaristo (siempre, E2 §5.8)
    await entra(api, EV);
    api.face(EV);
    await api.sayAs(EV, 'Pellejo. Lo he revisado en el periódico. Con jota y dos eles.');
    await api.say('Gracias, don Evaristo.');
    await api.wait(1400);                                                      // se lo piensa. Mucho.
    await api.sayAs(EV, '...Felicidades. Es la primera vez que lo digo sin adjunto.');
    await sale(api, EV);                                                       // se va

    // [N17] Entra Pilar con la bandeja de croquetas del brindis: todas menos una, con el hueco tapado con cinta
    // americana. La deja en la mesa, entre los treinta y ocho servicios.
    await entra(api, PI, S.croquetas, { sostener: drawBandejaPilar });
    api.faceActor(PI, 'up');
    await api.anim(PI, 'reach', 500);
    api.sostener(PI, null); api.show('meson.croquetas'); api.sfx('drop');
    await api.wait(300);
    api.faceActor(PI, 'bruno');
    await api.sayAs(PI, 'Y si alguien pregunta, a las 21:30 estaban todas.');

    // Ramírez entra por la puerta de la calle, con un cruasán mordido (paga el momento 4.3)
    await entra(api, RA, S.visita, { sostener: drawCruasan });
    api.face(RA);
    await api.sayAs(RA, 'Buenos días. ¿Me he perdido algo?');
    api.faceActor(C, RA);
    await api.sayAs(C, '¡Vuelve Ramírez! ¡Del desayuno más largo de la historia del club!');
    await api.say('Su chaqueta está en la Sala Amazonas. En el suelo. Con el Lector Medio.');
    // Ramírez se sienta en la silla de Bruno, masticando, y se acerca el jamón. Bruno se queda de pie.
    await api.walkActor(RA, S.ramirez[0], S.ramirez[1]);
    api.faceActor(RA, 'left'); api.pose(RA, 'sentado');
    await api.anim(RA, 'reach', 500);
    api.setState('meson.jamon_ramirez', 'cabecera');
    await api.wait(500);

    // la plaza 1, por fax ([N-FAX]: Celestino saca un papel del bolsillo del abrigo; plano detalle de la hoja: la de
    // Teodoro, cabecera de las 20:59, en matricial)
    api.sfx('paper');
    api.faceActor(C, 'bruno'); api.face(C);
    await api.sayAs(C, 'Y esto ha llegado por fax. De la Redacción de papel. Para ti.');
    await api.detalle({ w: ANCHO_HOJA + 6, h: 46, oscurecer: 0.35, draw: (g, r) => {
      const H = { E: estiloHoja(api.game, 'teodoro'), filas: partir(mayus(PLAZA_1)).map(t => ({ text: t })) };
      pintarHoja(g, H, r.x + 3, r.y + 4, H.filas.length);
    } }, async () => { await api.sayAs(C, `«${PLAZA_1}»`); });
    await api.say('No tengo coche.');
    await api.sayAs(C, 'Ni bici.');
    // Celestino tacha una línea en su libreta de la portería
    api.sostener(C, { draw: drawLibreta });
    await api.anim(C, 'reach', 600);
    api.sfx('paper');
    await api.wait(500);
    api.sostener(C, null);

    // Entra Yoli, con el abrigo puesto y el colirio en la mano
    await entra(api, Y);
    api.face(Y);
    // ENMIENDA E4 S6 (alternativa A): el ganador de Discover, un millón cien mil que no pasaron del titular; y una que sí
    await api.sayAs(Y, [lineaDiscover(api), 'Menos esa cuenta que comenta «abrígate» en todo...',
      'Se ha leído tu opa entera. Cuarenta y siete minutos. La portada dura nueve.']);
    await api.say('¿Cuántos, de un millón?');
    await api.sayAs(Y, 'Una. Pero se lo lee TODO. La he puesto de objetivo de empresa.');   // E2 L28 (fase B (16): sin la cafetera)
    await api.sayAs(Y, 'Y desde esta noche, otro. Comenta «gracias por sacarme». En mayúsculas.');
    api.faceActor(R, Y);                                                       // Brais se gira hacia ella
    await sale(api, Y);                                                        // Yoli sale
    api.face('down');

    // la abuela (llamada con el móvil de Bruno en primer plano)
    await api.phone.call({ caller: A, label: 'Abuela', ringMs: 2000 }, async () => {
      await api.phone.say('¿Bruno? ¿Has comido?');
      await api.say('Abuela. Salgo en el papel. Página 7. Con mi nombre bien escrito.');
      await api.phone.say('Ay, hijo. El papel lo dejé en 2011, que me manchaba el sofá.');
      await api.say('...');
      await api.phone.say('Yo te leo todas las mañanas en el móvil. Te pongo un corazoncito.');
      // (E2 fase B (17): fuera «¿En todo?» / «En todo. Hasta en lo del Euríbor.» / «…muy bonito.»; (1): fuera el rumor A)
      await api.phone.say('Y te pongo «abrígate». Que nunca contestas.');
    });
    // Bruno baja el móvil y teclea con el pulgar, despacio: primer plano, bajo su pieza, un comentario nuevo
    await api.wait(600);
    await api.phone.app(COMENTARIOS(false));
    await api.anim('bruno', 'reach', 900);
    api.sfx('click');
    await api.phone.app(COMENTARIOS(true));
    await api.narrate('Bruno Pellejo ha respondido: «Abrígate tú.»');
    await api.wait(1200);
    await api.phone.read(A, '...¡Ay! ¡Me ha contestado el periódico!');
    await api.phone.close();
    // Bruno sale a la calle con el periódico bajo el brazo y la bufanda del Ibex. Fundido a negro.
    api.music(null, 2.5);
    api.background(async (b) => {
      await b.walkTo(S.puerta[0], S.puerta[1]);
      b.setState('meson.puerta_calle', 'abierta'); b.sfx('door');
    });
    await api.wait(1800);
    await api.fadeOut(1600);
  });
  api.setFlag('juego_terminado', true);
  await feDeErratasYCreditos(api);
}

/** La libreta de la portería de Celestino (api.sostener), con el boli. */
function drawLibreta(g, x, y) {
  const bx = Math.round(x - 3), by = Math.round(y - 5);
  rect(g, bx, by, 6, 7, '#2a4a7a'); rect(g, bx + 1, by + 1, 4, 5, PAL.paper[6]); hline(g, bx + 1, by + 3, 4, PAL.ink[2]);
  line(g, bx + 6, by - 2, bx + 3, by + 3, PAL.metal[6]);
}

// ------------------------------------------------------------------ la fe de erratas (tarjeta fija, §9)
// Repartida a mano: el texto de la tarjeta tiene 216 px de ancho y ninguna línea debe partirse sola.
export const FE_DE_ERRATAS = [
  'En la edición de ayer, donde decía',
  '«inteligencia artificial»',
  'debía decir «Brais».',
  '',
  'Donde decía «Por Bruno Pellejo»',
  'debía decir «Por Bruno Pellejo».',
  '',
  'Lamentamos el acierto.',
];

// ------------------------------------------------------------------ créditos (cortos, informativos, sin gag de cierre)
function creditos(api) {
  const asig = (title, ...lines) => [{ text: title, title: true }, ...lines, ''];
  return [
    { text: 'Becario al borde de un ataque de cierre', title: true },
    'Una aventura de cierre',
    '', '',
    ...asig('Guion', 'Asignado a: el equipo de guion', '(tras tres reuniones rápidas)'),
    ...asig('Puzles y duelos', 'Asignado a: quien no se escaqueó'),
    ...asig('Motor y pegamento', 'Asignado a: Sistemas. Ticket nº 4.', 'Estado: cerrado.'),
    ...asig('Fondos', 'Asignado a: tres artistas con tipómetro'),
    { text: 'Música', title: true }, MARCA_PLANO,
    ...Array(PLANO_N).fill(''),                                               // hueco: la viñeta de Aurora
    ...asig('Café', 'Asignado a: Gertrudis. Se lo había ganado.'),
    ...asig('Audiencia', 'Asignado a: una lectora. Cuarenta y siete minutos.'),
    ...asig('Controlling', 'Asignado a: don Evaristo Salvedad. Leyó hasta el final.'),          // E2 §5.8
    ...asig('Eventos', 'Asignado a: Pilar Escaleta. Empezamos en cinco minutos.'),
    ...asig('Reenvíos', 'Asignado a: Tadeo Adjunto. La IA estaba de acuerdo.'),
    ...asig('Material', 'Asignado a: Custodia Precinto. Devuélvanle el boli.'),
    ...asig('Salas', 'Asignado a: Ramírez (viernes, 20:59, recurrente)'),
    ...asig('Rumores', 'Asignado a: la planta del vestíbulo (micrófono de 1994)'),
    ...asig('Plazas de garaje', 'Asignado a: Bruno Pellejo (plaza 1, sin coche)'),
    ...asig('Lector Medio', 'Atrezo. Focus group 2014. Asintió.'),
    ...asig('Sala Polivalente', 'Cuenta atrás: 00:04:59. Por fin empezamos.'),
    'Ninguna rotativa fue apagada',
    'durante el desarrollo de este juego.',
    '', '',
    'Gracias por jugar.',
    'Abrígate.',
  ];
}
const PLANO_N = 10;                 // líneas en blanco que deja la viñeta de Aurora (10 × 13 px)
const MARCA_PLANO = 'Asignado a: un secuenciador de onda cuadrada';

/** Viñeta de los créditos (★ del plan): Aurora lee la fe de erratas, se quita las gafas y se desmaya sobre el Libro de
 *  Estilo. Sube con los créditos; `k` = 0 (entra por abajo) … 1 (sale arriba). */
function planoAurora(g, x, y, w, h, k) {
  rect(g, x - 2, y - 2, w + 4, h + 4, PAL.ink[0]);
  gradV(g, x, y, w, h, ['#2a1c16', '#3a281c', '#4a3422']);
  glow(g, x + w * 0.35, y + 14, 50, 22, PAL.gold[5], 0.16);
  vline(g, x + w * 0.35, y, 8, PAL.metal[2]); rect(g, x + w * 0.35 - 6, y + 7, 13, 4, PAL.gold[3]);  // lámpara de techo
  const my = y + h - 26;
  rect(g, x + 8, my, w - 16, 20, PAL.wood[3]); rect(g, x + 8, my, w - 16, 5, PAL.wood[4]); hline(g, x + 8, my, w - 16, PAL.wood[6]); rect(g, x + 12, my + 5, 4, 21, PAL.wood[2]); rect(g, x + w - 16, my + 5, 4, 21, PAL.wood[2]);
  const bx = x + w / 2 - 4, by = my - 11;
  rect(g, bx, by, 34, 11, '#5a1a1a'); hline(g, bx, by, 34, '#8a3030'); rect(g, bx + 2, by + 3, 30, 1, PAL.paper[5]); rect(g, bx + 2, by + 7, 30, 1, PAL.paper[5]);
  drawText(g, 'LIBRO DE ESTILO', x + w / 2, my + 8, PAL.paper[4], { outline: null, align: 'center' });
  const ax = x + w / 2 - 26;
  const fase = k < 0.38 ? 'lee' : k < 0.6 ? 'gafas' : 'desmayo';
  const skin = '#e0b494', card = '#7a2032', hair = '#b8b8bc';
  if (fase !== 'desmayo') {
    rect(g, ax - 7, my - 22, 16, 22, card); rect(g, ax - 6, my - 21, 2, 20, '#922a3e');
    ellipse(g, ax + 1, my - 29, 6, 7, skin);
    ellipse(g, ax + 1, my - 36, 5, 3, hair); line(g, ax + 3, my - 41, ax + 7, my - 33, PAL.red[3]);
    if (fase === 'lee') {
      hline(g, ax - 3, my - 29, 9, PAL.ink[1]);
      rect(g, ax + 6, my - 26, 16, 12, PAL.paper[6]); frameRect(g, ax + 6, my - 26, 16, 12, PAL.paper[2]);
      for (let i = 0; i < 4; i++) hline(g, ax + 8, my - 24 + i * 3, 11 - i, PAL.paper[1]);
    } else {
      rect(g, ax + 9, my - 18, 6, 2, PAL.ink[1]); line(g, ax + 9, my - 18, ax + 7, my - 22, PAL.metal[4]);
      rect(g, ax - 1, my - 30, 1, 1, PAL.ink[0]); rect(g, ax + 3, my - 30, 1, 1, PAL.ink[0]);
    }
  } else {
    rect(g, ax - 4, my - 13, 26, 13, card);
    ellipse(g, bx + 8, by - 5, 7, 5, skin);
    ellipse(g, bx + 4, by - 9, 5, 3, hair); line(g, bx + 1, by - 12, bx + 9, by - 9, PAL.red[3]);
    rect(g, bx + 18, by - 2, 7, 2, PAL.ink[1]);
    if (Math.floor(k * 40) % 4 < 2) drawText(g, 'z', bx + 22, by - 18, PAL.paper[4], { outline: null });
  }
  frameRect(g, x - 2, y - 2, w + 4, h + 4, PAL.paper[2]);
}

function creditsDraw(api) {
  const G = api.game, base = game.ending && game.ending.draw;
  return (g, t) => {
    if (base) base(g, t); else gradV(g, 0, 0, 320, 200, [PAL.ink[0], PAL.night[1], PAL.night[2]]);
    const e = G.ending; if (!e) return;
    const y0 = 200 - t / 1000 * (e.def.speed || 14) + (e.def.startY ?? 0);
    const im = e.lines.findIndex(l => l.t === MARCA_PLANO);
    if (im >= 0) {
      const py = Math.round(y0 + (im + 1) * LH) + 6, ph = PLANO_N * LH - 12;
      if (py < 200 && py + ph > 0) {
        try { planoAurora(g, 92, py, 136, ph, 1 - (py + ph) / (200 + ph)); } catch (err) { /* decorativo */ }
      }
    }
  };
}

/** Tarjeta fija de la fe de erratas (mínimo 6 s, luego espera al clic) y créditos. Tras los créditos, el título. */
async function feDeErratasYCreditos(api) {
  await api.tarjeta({ titulo: 'FE DE ERRATAS', lineas: FE_DE_ERRATAS, minMs: 6000 });
  await api.ending({ credits: creditos(api), draw: creditsDraw(api), music: 'm_creditos', theEnd: 'FIN' });
}

export const finalScenes = { final, epilogo: final };
export { creditos as creditosFinales };
